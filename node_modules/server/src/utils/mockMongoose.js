const fs = require('fs');
const path = require('path');

const DB_FILE = process.env.VERCEL 
  ? path.join('/tmp', 'db.json')
  : path.join(__dirname, '../../db.json');

let memoryDB = null;

// Helper to load/save JSON data
function loadDB() {
  if (memoryDB && process.env.VERCEL) {
    return memoryDB;
  }
  if (!fs.existsSync(DB_FILE)) {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify({ users: [], activities: [], feedbacks: [], newsletters: [] }, null, 2));
    } catch (e) {
      // Ignore write errors on read-only environments
    }
  }
  try {
    const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    memoryDB = data;
    return data;
  } catch (e) {
    return memoryDB || { users: [], activities: [], feedbacks: [], newsletters: [] };
  }
}

function saveDB(data) {
  memoryDB = data;
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (e) {
    // Ignore write errors on read-only environments
  }
}

// Generate ObjectId-like string
function generateId() {
  return Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
}

function getDeepField(obj, path) {
  if (!obj) return undefined;
  const parts = path.split('.');
  let curr = obj;
  for (const part of parts) {
    if (curr === null || curr === undefined) return undefined;
    curr = curr[part];
  }
  return curr;
}

function setDeepField(obj, path, val) {
  const parts = path.split('.');
  let curr = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    if (!curr[part]) curr[part] = {};
    curr = curr[part];
  }
  curr[parts[parts.length - 1]] = val;
}

function matchQuery(item, query) {
  for (const [key, val] of Object.entries(query)) {
    if (key === '$or') {
      const matched = val.some(subQ => matchQuery(item, subQ));
      if (!matched) return false;
      continue;
    }
    
    const itemVal = getDeepField(item, key);
    
    if (val && typeof val === 'object' && !Array.isArray(val) && !(val instanceof Date)) {
      if (val.$regex) {
        const flags = val.$options || '';
        const regex = new RegExp(val.$regex, flags);
        if (!regex.test(itemVal)) return false;
      } else if (val.$gte) {
        const compareVal = val.$gte instanceof Date ? val.$gte.getTime() : val.$gte;
        const currentVal = itemVal instanceof Date ? itemVal.getTime() : new Date(itemVal).getTime();
        if (!(currentVal >= compareVal)) return false;
      } else if (val.$lte) {
        const compareVal = val.$lte instanceof Date ? val.$lte.getTime() : val.$lte;
        const currentVal = itemVal instanceof Date ? itemVal.getTime() : new Date(itemVal).getTime();
        if (!(currentVal <= compareVal)) return false;
      } else {
        if (JSON.stringify(itemVal) !== JSON.stringify(val)) return false;
      }
    } else {
      if (itemVal !== val) return false;
    }
  }
  return true;
}

class Schema {
  constructor(definition, options) {
    this.definition = definition;
    this.options = options;
    this.methods = {};
    this.statics = {};
    this.preHooks = {};
  }
  
  pre(event, fn) {
    this.preHooks[event] = this.preHooks[event] || [];
    this.preHooks[event].push(fn);
  }
}

Schema.Types = {
  ObjectId: 'ObjectId',
  String: 'String',
  Number: 'Number',
  Boolean: 'Boolean',
  Date: 'Date',
};

const models = {};

function createModelClass(modelName, schema) {
  const collectionName = modelName.toLowerCase() + 's';

  class Document {
    constructor(data) {
      Object.assign(this, data);
      if (!this._id) {
        this._id = generateId();
      }
      if (!this.createdAt) {
        this.createdAt = new Date().toISOString();
      }
      this.updatedAt = new Date().toISOString();
    }

    async save(options = {}) {
      if (schema.preHooks['save']) {
        for (const hook of schema.preHooks['save']) {
          await new Promise((resolve, reject) => {
            hook.call(this, (err) => {
              if (err) reject(err);
              else resolve();
            });
          });
        }
      }

      const db = loadDB();
      db[collectionName] = db[collectionName] || [];
      const index = db[collectionName].findIndex(d => d._id === this._id);
      
      const plainObj = JSON.parse(JSON.stringify(this));
      if (index >= 0) {
        db[collectionName][index] = { ...db[collectionName][index], ...plainObj, updatedAt: new Date().toISOString() };
      } else {
        db[collectionName].push(plainObj);
      }
      saveDB(db);
      return this;
    }

    toObject() {
      const clone = {};
      for (const [key, val] of Object.entries(this)) {
        if (Object.prototype.hasOwnProperty.call(this, key)) {
          try {
            clone[key] = JSON.parse(JSON.stringify(val));
          } catch (e) {
            clone[key] = val;
          }
        }
      }
      return clone;
    }

    toJSON() {
      if (schema.methods.toJSON) {
        return schema.methods.toJSON.call(this);
      }
      return this.toObject();
    }
  }

  if (schema.methods) {
    for (const [methodName, fn] of Object.entries(schema.methods)) {
      Document.prototype[methodName] = fn;
    }
  }

  class Query {
    constructor(execFn) {
      this.execFn = execFn;
      this._sort = null;
      this._limit = null;
      this._skip = null;
      this._select = null;
    }

    sort(s) { this._sort = s; return this; }
    limit(l) { this._limit = l; return this; }
    skip(s) { this._skip = s; return this; }
    select(s) { this._select = s; return this; }

    async then(resolve, reject) {
      try {
        const res = await this.exec();
        resolve(resolve ? resolve(res) : res);
      } catch (err) {
        if (reject) reject(err);
        else throw err;
      }
    }

    async exec() {
      return this.execFn(this);
    }
  }

  Document.find = function(query = {}) {
    return new Query((q) => {
      const db = loadDB();
      let list = db[collectionName] || [];
      
      list = list.filter(item => matchQuery(item, query));
      
      if (q._sort) {
        const sortField = typeof q._sort === 'string' ? q._sort : Object.keys(q._sort)[0];
        const sortOrder = typeof q._sort === 'string' ? (q._sort.startsWith('-') ? -1 : 1) : q._sort[sortField];
        const field = typeof q._sort === 'string' ? q._sort.replace(/^-/, '') : sortField;
        
        list.sort((a, b) => {
          if (a[field] < b[field]) return -1 * sortOrder;
          if (a[field] > b[field]) return 1 * sortOrder;
          return 0;
        });
      }

      if (q._skip) list = list.slice(q._skip);
      if (q._limit) list = list.slice(0, q._limit);

      return list.map(item => new Document(item));
    });
  };

  Document.findOne = function(query = {}) {
    return new Query((q) => {
      const db = loadDB();
      const list = db[collectionName] || [];
      const item = list.find(item => matchQuery(item, query));
      return item ? new Document(item) : null;
    });
  };

  Document.findById = function(id) {
    if (id && id._id) id = id._id;
    return Document.findOne({ _id: id });
  };

  Document.create = async function(data) {
    const doc = new Document(data);
    await doc.save();
    return doc;
  };

  Document.findByIdAndUpdate = async function(id, update, options = {}) {
    if (id && id._id) id = id._id;
    const doc = await Document.findById(id);
    if (!doc) return null;
    
    if (update.$inc) {
      for (const [key, val] of Object.entries(update.$inc)) {
        setDeepField(doc, key, (getDeepField(doc, key) || 0) + val);
      }
    }
    const setObj = update.$set || update;
    for (const [key, val] of Object.entries(setObj)) {
      if (key !== '$inc' && key !== '$set') {
        setDeepField(doc, key, val);
      }
    }
    
    await doc.save();
    return doc;
  };

  Document.countDocuments = async function(query = {}) {
    const db = loadDB();
    const list = db[collectionName] || [];
    return list.filter(item => matchQuery(item, query)).length;
  };

  Document.deleteMany = async function(query = {}) {
    const db = loadDB();
    const list = db[collectionName] || [];
    db[collectionName] = list.filter(item => !matchQuery(item, query));
    saveDB(db);
    return { deletedCount: list.length - db[collectionName].length };
  };

  Document.findByIdAndDelete = async function(id) {
    if (id && id._id) id = id._id;
    const db = loadDB();
    const list = db[collectionName] || [];
    const index = list.findIndex(item => item._id === id);
    if (index >= 0) {
      list.splice(index, 1);
      saveDB(db);
      return { _id: id };
    }
    return null;
  };

  Document.aggregate = function(pipeline) {
    return new Query((q) => {
      const db = loadDB();
      const list = db[collectionName] || [];
      
      if (pipeline && pipeline.length > 0) {
        const groupStage = pipeline.find(stage => stage.$group);
        if (groupStage) {
          const groupFields = groupStage.$group;
          const result = {};
          
          for (const item of list) {
            const matchStage = pipeline.find(stage => stage.$match);
            if (matchStage && !matchQuery(item, matchStage.$match)) {
              continue;
            }
            
            let key = '';
            if (groupFields._id && typeof groupFields._id === 'object') {
              if (groupFields._id.$dateToString) {
                const dateVal = new Date(item.createdAt);
                key = isNaN(dateVal.getTime()) ? '' : dateVal.toISOString().split('T')[0];
              } else {
                key = JSON.stringify(groupFields._id);
              }
            } else if (typeof groupFields._id === 'string' && groupFields._id.startsWith('$')) {
              key = item[groupFields._id.slice(1)];
            } else {
              key = groupFields._id;
            }
            
            if (!result[key]) {
              result[key] = { _id: key };
              for (const [k, val] of Object.entries(groupFields)) {
                if (k === '_id') continue;
                if (val.$sum) result[key][k] = 0;
                else if (val.$first) {
                  const firstField = val.$first.startsWith('$') ? val.$first.slice(1) : val.$first;
                  result[key][k] = item[firstField];
                }
              }
            }
            
            for (const [k, val] of Object.entries(groupFields)) {
              if (k === '_id') continue;
              if (val.$sum) {
                const inc = typeof val.$sum === 'number' ? val.$sum : (item[val.$sum.slice(1)] || 0);
                result[key][k] += inc;
              }
            }
          }
          
          let outList = Object.values(result);
          const sortStage = pipeline.find(stage => stage.$sort);
          if (sortStage) {
            const sortField = Object.keys(sortStage.$sort)[0];
            const sortOrder = sortStage.$sort[sortField];
            outList.sort((a, b) => {
              if (a[sortField] < b[sortField]) return -1 * sortOrder;
              if (a[sortField] > b[sortField]) return 1 * sortOrder;
              return 0;
            });
          }
          
          const limitStage = pipeline.find(stage => stage.$limit);
          if (limitStage) {
            outList = outList.slice(0, limitStage.$limit);
          }
          return outList;
        }
      }
      return list;
    });
  };

  return Document;
}

const mockMongoose = {
  Schema: Schema,
  model: function(name, schema) {
    if (!models[name]) {
      models[name] = createModelClass(name, schema);
    }
    return models[name];
  },
  connect: async function(uri) {
    console.log('🔌 [Mock DB] Connected to local JSON database at ' + DB_FILE);
    return true;
  },
  connection: {
    on: (event, cb) => {},
    once: (event, cb) => { if (event === 'open') cb(); },
    close: async () => {},
  }
};

mockMongoose.Schema.Types = Schema.Types;

module.exports = mockMongoose;
