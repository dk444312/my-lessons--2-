
import React from 'react';

const Spinner: React.FC<{ size?: number }> = ({ size = 6 }) => {
    return (
        <div className={`animate-spin rounded-full h-${size} w-${size} border-b-2 border-brand-secondary`}></div>
    );
};

export default Spinner;
