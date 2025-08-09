import {Result, Spin} from 'antd';
import React from 'react';
import {BarChartOutlined} from '@ant-design/icons';

interface ChartGeneratingProps {
  message?: string;
}

/**
 * 图表生成中组件
 * @param message
 * @constructor
 */
const ChartGenerating: React.FC<ChartGeneratingProps> = ({message = '图表生成中，请稍候...'}) => {
  return (
    <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%'}}>
      <Result
        icon={<Spin indicator={<BarChartOutlined style={{color: '#1890ff', fontSize: 48}} spin/>}/>}
        title={message}
        style={{padding: 16, width: '100%'}}
      />
    </div>
  );
};

export default ChartGenerating;
