import {Avatar, Card, List, message, Spin, Typography, Tag} from 'antd';
import React, {useEffect, useState} from 'react';
import {listMyChartByPageUsingPost} from "@/services/AI_BI/chartController";
import ReactECharts from "echarts-for-react";
import {useModel} from "@umijs/max";
import Search from "antd/es/input/Search";
import ChartError from "@/components/ChartError";
import ChartGenerating from "@/components/ChartGenerating";
import ChartQueuing from "@/components/ChartQueuing";

const {Text, Title} = Typography;

/**
 * 我的图表
 * @constructor
 */
const MyChartPage: React.FC = () => {
  const initSearchParams = {
    pageSize: 4,
    current: 1,
    sortField: 'createTime',
    sortOrder: 'desc',
  }
  const [searchParams, setSearchParams] = useState<API.ChartQueryRequest>({...initSearchParams});
  const [chartList, setChartList] = useState<API.Chart[]>();
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const {initialState} = useModel('@@initialState');
  const {currentUser} = initialState ?? {};

  /**
   * 加载数据
   */
  const loadData = async () => {
    setLoading(true);
    try {
      const res = await listMyChartByPageUsingPost(searchParams);
      if (res.data) {
        setChartList(res.data.records ?? []);
        setTotal(res.data.total ?? 0);
      } else {
        message.error('获取图表失败' + res.message);
      }
    } catch (e: any) {
      message.error('获取图表失败' + e.message);
    }
    setLoading(false);
  };

  /**
   * 安全解析图表配置
   * @param jsonString
   */
  const safeParseAndFilterEChartsOption = (jsonString: string): any => {
    if (!jsonString) {
      throw new Error('图表配置为空');
    }

    try {
      let chartOption = JSON.parse(jsonString);
      if (chartOption && typeof chartOption === 'object') {
        delete chartOption.title;
      }
      return chartOption;
    } catch (e) {
      try {
        const sanitizedJson = jsonString
          .replace(/eval\s*\(/g, '')
          .replace(/document\./g, '')
          .replace(/window\./g, '');

        if (sanitizedJson.includes('echarts')) {
          throw new Error('包含未定义的 echarts 引用');
        }

        const chartOption = new Function(`return (${sanitizedJson})`)();
        if (chartOption && typeof chartOption === 'object') {
          delete chartOption.title;
        }
        return chartOption;
      } catch (safeError) {
        throw new Error(`解析失败: ${safeError.message}`);
      }
    }
  };

  /**
   * 钩子
   */
  useEffect(() => {
    loadData();
  }, [searchParams]);

  return (
    <div className="my-chart-page">
      <div style={{marginBottom: 24}}>
        <Search
          placeholder="请输入图表名称"
          enterButton
          loading={loading}
          onSearch={(value) => {
            setSearchParams({
              ...initSearchParams,
              name: value,
            });
          }}
          style={{maxWidth: 600}}
        />
      </div>

      <List
        grid={{
          gutter: 16,
          xs: 1,
          sm: 1,
          md: 1,
          lg: 2,
          xl: 2,
          xxl: 2,
        }}
        pagination={{
          onChange: (page, pageSize) => {
            setSearchParams({
              ...searchParams,
              current: page,
              pageSize: pageSize,
            });
          },
          pageSize: searchParams.pageSize,
          current: searchParams.current,
          total: total,
          showSizeChanger: true,
          pageSizeOptions: ['4', '8', '12', '16']
        }}
        loading={loading}
        dataSource={chartList}
        renderItem={(item) => (
          <List.Item key={item.id}>
            <Card
              style={{height: '100%', display: 'flex', flexDirection: 'column'}}
              styles={{body: {
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  padding: 0
                }}}
            >
              {/* 图表标题区域 */}
              <div style={{
                padding: 16,
                borderBottom: '1px solid #f0f0f0',
                background: '#fafafa'
              }}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                  <div style={{display: 'flex', alignItems: 'center'}}>
                    <Avatar src={currentUser?.userAvatar} style={{marginRight: 12}}/>
                    <Title level={5} ellipsis style={{margin: 0, maxWidth: 200}}>
                      {item.name || '未命名图表'}
                    </Title>
                  </div>
                  <>
                    {item.status === 'succeed' &&
                      <>
                        <Tag color="green" style={{marginLeft: 8, alignSelf: 'flex-start'}}>已完成</Tag>
                      </>
                    }
                    {item.status === 'failed' &&
                      <>
                        <Tag color="red" style={{marginLeft: 8, alignSelf: 'flex-start'}}>生成失败</Tag>
                      </>
                    }
                    {item.status === 'running' &&
                      <>
                        <Tag color="orange" style={{marginLeft: 8, alignSelf: 'flex-start'}}>生成中</Tag>
                      </>
                    }
                    {item.status === 'wait' &&
                      <>
                        <Tag color="gray" style={{marginLeft: 8, alignSelf: 'flex-start'}}>排队中</Tag>
                      </>
                    }
                  </>
                  <>
                    {item.chartType && (
                    <Tag color="blue" style={{marginLeft: 8, alignSelf: 'flex-start'}}>
                      {item.chartType}
                    </Tag>
                    )}
                  </>

                </div>
              </div>

              {/* 图表展示区域 */}
              <div style={{
                flex: 1,
                padding: 16,
                minHeight: 330,
                display: 'flex',
                flexDirection: 'column'
              }}>
                {(() => {
                  try {

                    // 如果图表生成失败，则显示错误信息
                    if (item.status === 'failed'){
                      return (
                        <div style={{
                          flex: 1,
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}>
                          <ChartError error={item.execMessage}/>
                        </div>
                      );
                    }if (item.status === 'running'){
                      return (
                        <div style={{
                          flex: 1,
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}>
                          <ChartGenerating/>
                        </div>
                      );
                    }
                    if (item.status === 'wait'){
                      return (
                        <div style={{
                          flex: 1,
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}>
                          <ChartQueuing/>
                        </div>
                      );
                    }
                    if (item.status === 'succeed') {
                      const chartOption = safeParseAndFilterEChartsOption(item.genChart);
                      if (item.status === 'succeed'&& chartOption && Object.keys(chartOption).length > 0) {
                        return (
                          <ReactECharts
                            option={chartOption}
                            style={{flex: 1}}
                            opts={{renderer: 'svg'}}
                          />
                        );
                      }
                    }
                  } catch (e) {
                    return (
                      <div style={{
                        flex: 1,
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}>
                        <ChartError error={e}/>
                      </div>
                    );
                  }
                })()}
              </div>

              {/* 分析目标区域 */}
              <div style={{
                padding: 16,
                borderTop: '1px solid #f0f0f0',
                background: '#fafafa'
              }}>
                <Text strong style={{display: 'block', marginBottom: 8}}>分析目标：</Text>
                <Text style={{
                  display: 'block',
                  lineHeight: 1.6,
                  wordBreak: 'break-word'
                }}>
                  {item.goal || '未提供分析目标'}
                </Text>
              </div>
            </Card>
          </List.Item>
        )}
      />
    </div>
  );
};

export default MyChartPage;
