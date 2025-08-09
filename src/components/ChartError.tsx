import {Result} from 'antd';
import React from 'react';
import {WarningOutlined} from '@ant-design/icons';


interface ChartErrorProps {
  error: Error | string;
}

/**
 * 错误页面
 * @param error
 * @constructor
 */
const ChartError: React.FC<ChartErrorProps> = ({error}) => {
  const errorMessage = error instanceof Error ? error.message : error;

  return (
    <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%'}}>
      <style>
        {`@keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
          }
        `}
      </style>
      <Result
        status="warning"
        icon={
          <WarningOutlined
            style={{
              color: '#faad14',
              fontSize: 48,
              animation: 'pulse 1.5s infinite'
            }}
          />
        }
        title={errorMessage}
        style={{padding: 16, width: '100%'}}
      />
    </div>
  );
};

export default ChartError;
