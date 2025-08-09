import {Progress, Result, Spin} from 'antd';
import React from 'react';
import {HourglassOutlined} from '@ant-design/icons';

interface ChartQueuingProps {
  message?: string;
  progress?: number;
}

/**
 * 图表排队中组件
 * @param message
 * @param progress
 * @constructor
 */
const ChartQueuing: React.FC<ChartQueuingProps> = ({message = '正在排队等待生成，请稍候...', progress}) => {
  return (
    <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%'}}>
      <Result
        icon={
          progress !== undefined ? (
            <Progress type="circle" percent={progress} strokeColor="#1890ff"/>
          ) : (
            <Spin indicator={<HourglassOutlined style={{color: '#1890ff', fontSize: 48}} spin />} />
          )
        }
        title={message}
        style={{padding: 16, width: '100%'}}
      />
    </div>
  );
};

export default ChartQueuing;
