import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setActiveCategory } from '../store/slices/uiSlice';
import ToolGrid from '../components/tools/ToolGrid';

const ToolsPage = () => {
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const category = searchParams.get('category') || 'all';

  React.useEffect(() => {
    dispatch(setActiveCategory(category));
  }, [category, dispatch]);

  return (
    <div style={{ paddingTop: '68px', minHeight: '100vh' }}>
      {/* Top ad */}
      <div className="container" style={{ paddingTop: '24px' }}>
        <div className="ad-banner ad-banner-top">Advertisement · Top Banner (728×90)</div>
      </div>
      <ToolGrid showTitle={true} />
    </div>
  );
};

export default ToolsPage;
