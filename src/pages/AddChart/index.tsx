import {Alert, Button, Card, Col, Form, message, Row, Select, Space, Spin, Typography, Upload} from 'antd';
import React, {useState} from 'react';
import {BarChartOutlined, FileTextOutlined, UploadOutlined} from '@ant-design/icons';
import TextArea from "antd/es/input/TextArea";
import {genChartByAiUsingPost} from "@/services/AI_BI/chartController";
import ReactECharts from 'echarts-for-react';
import Collapse from 'antd/es/collapse/Collapse';
import ReactJson from 'react-json-view';
import ChartError from "@/components/ChartError";
import ChartGenerating from "@/components/ChartGenerating";

const {Text} = Typography;
const {Option} = Select;
const {Panel} = Collapse;

/**
 * 添加图表(同步)页面
 * @constructor
 */
const AddChart: React.FC = () => {
  const [form] = Form.useForm();
  const [chart, setChart] = useState<API.BiResponse>();
  const [option, setOption] = useState<any>();
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [fileList, setFileList] = useState<any[]>([]);
  const [chartError, setChartError] = useState<string | null>(null);

  /**
   * 解析结果
   * @param result
   */
  const renderAnalysisResult = (result: string) => {
    if (!result) return null;

    try {
      const jsonData = JSON.parse(result);
      return (
        <div style={{marginTop: 16}}>
          <ReactJson
            src={jsonData}
            name={false}
            displayDataTypes={false}
            collapsed={1}
            collapseStringsAfterLength={80}
            theme="monokai"
            style={{
              backgroundColor: '#2a2a2a',
              padding: 12,
              borderRadius: 6
            }}
          />
        </div>
      );
    } catch (e) {
      return (
        <Collapse defaultActiveKey={['1']} ghost>
          <Panel
            header={<Text strong>核心结论</Text>}
            key="1"
            style={{backgroundColor: '#f9f9f9', borderRadius: 6}}
          >
            <div style={{padding: '8px 0'}}>
              {result.split('\n').map((line, index) => (
                <p key={index} style={{margin: '6px 0', lineHeight: 1.6}}>
                  {line}
                </p>
              ))}
            </div>
          </Panel>
        </Collapse>
      );
    }
  };

  /**
   * 安全解析JSON
   * @param jsonString
   */
  const safeParseEChartsOption = (jsonString: string): any => {
    if (!jsonString) {
      throw new Error('图表配置为空');
    }

    try {
      return JSON.parse(jsonString);
    } catch (e) {
      try {
        const sanitizedJson = jsonString
          .replace(/eval\s*\(/g, '')
          .replace(/document\./g, '')
          .replace(/window\./g, '');

        if (sanitizedJson.includes('echarts')) {
          throw new Error('包含未定义的 echarts 引用');
        }
        return new Function(`return (${sanitizedJson})`)();
      } catch (safeError) {
        throw new Error(`解析失败: ${safeError.message}`);
      }
    }
  };

  /**
   * 提交表单
   * @param values
   */
  const onFinish = async (values: any) => {
    if (submitting) return;
    if (!fileList.length) {
      message.warning('请上传数据文件');
      return;
    }

    setSubmitting(true);
    setChartError(null);
    setChart(undefined);
    setOption(undefined);

    const params = {
      ...values,
      file: undefined,
    };

    try {
      const res = await genChartByAiUsingPost(
        params,
        {},
        fileList[0].originFileObj
      );

      if (!res?.data) {
        message.error('分析失败，请稍后重试');
        return;
      }

      try {
        const chartOption = safeParseEChartsOption(res.data.genChart || '');
        setChart(res.data);
        setOption(chartOption);
        message.success('分析成功！');
      } catch (parseError) {
        setChartError(`图表配置解析失败: ${parseError.message}`);
        message.warning('图表渲染失败，但分析结果可用');
        setChart(res.data);
      }
    } catch (e: any) {
      message.error(`分析失败: ${e.message || '未知错误'}`);
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * 文件上传前处理
   * @param file
   */
  const beforeUpload = (file: File) => {
    const isCsv = file.type === 'xlsx' || file.name.endsWith('.xlsx');
    if (!isCsv) {
      message.error('仅支持 xlsx 文件');
    }
    return isCsv;
  };

  /**
   * 文件上传改变
   * @param info
   */
  const handleUploadChange = (info: any) => {
    let fileList = [...info.fileList];
    fileList = fileList.slice(-1);
    setFileList(fileList);
  };

  /**
   * 重置表单
   */
  const handleReset = () => {
    form.resetFields();
    setFileList([]);
    setChart(undefined);
    setOption(undefined);
    setChartError(null);
  };

  return (
    <div className="add-chart" style={{padding: '0 24px', height: '85vh'}}>
      <Row gutter={[32, 32]} style={{height: '100%'}}>
        <Col xs={24} md={12} style={{height: '100%'}}>
          <Card
            title={<Space><BarChartOutlined style={{color: '#1890ff'}}/>分析配置</Space>}
            style={{
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
              borderRadius: 8,
              height: '100%',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <Form
              form={form}
              name="addChart"
              onFinish={onFinish}
              layout="vertical"
              initialValues={{chartType: '折线图'}}
              style={{height: '100%'}}
            >
              <div style={{marginBottom: 16}}></div>
              <Form.Item
                name="goal"
                label={<Text strong style={{fontSize: 15}}>分析目标</Text>}
                rules={[{required: true, message: '请输入分析目标!'}]}
              >
                <TextArea
                  placeholder="请输入你的分析目标，例如：分析用户增长趋势、销售额对比等"
                  rows={4}
                  style={{borderRadius: 6}}
                />
              </Form.Item>

              <div style={{marginBottom: 16}}></div>
              <Form.Item
                name="name"
                label={<Text strong style={{fontSize: 15}}>图表名称</Text>}
              >
                <TextArea
                  placeholder="请输入图表名称（可选）"
                  rows={1}
                  style={{borderRadius: 6}}
                />
              </Form.Item>

              <div style={{marginBottom: 16}}></div>
              <Form.Item
                name="chartType"
                label={<Text strong style={{fontSize: 15}}>图表类型</Text>}
              >
                <Select
                  placeholder="请选择图表类型"
                  style={{borderRadius: 6}}
                >
                  <Option value="折线图">折线图</Option>
                  <Option value="柱状图">柱状图</Option>
                  <Option value="堆叠图">堆叠图</Option>
                  <Option value="旋风条形图">旋风条形图</Option>
                  <Option value="饼图">饼图</Option>
                  <Option value="多维条形图">多维条形图</Option>
                  <Option value="箱线图">箱线图</Option>
                  <Option value="堆积条形图">堆积条形图</Option>
                  <Option value="散点图">散点图</Option>
                  <Option value="雷达图">雷达图</Option>
                  <Option value="热力图">热力图</Option>
                  <Option value="面积图">面积图</Option>
                  <Option value="漏斗图">漏斗图</Option>
                  <Option value="仪表盘">仪表盘</Option>
                  <Option value="树图">树图</Option>
                  <Option value="矩形树图">矩形树图</Option>
                  <Option value="旭日图">旭日图</Option>
                </Select>
              </Form.Item>

              <div style={{marginBottom: 16}}></div>
              <Form.Item
                label={<Text strong style={{fontSize: 15}}>数据文件</Text>}
                required
                extra={<Text type="secondary">仅支持 XLSX 格式文件</Text>}
              >
                <Upload
                  name="file"
                  fileList={fileList}
                  beforeUpload={beforeUpload}
                  onChange={handleUploadChange}
                  maxCount={1}
                  accept=".xlsx"
                >
                  <Button
                    icon={<UploadOutlined/>}
                    style={{borderRadius: 6}}
                    disabled={submitting}
                  >
                    上传 XLSX文件
                  </Button>
                </Upload>
              </Form.Item>

              <div style={{marginBottom: 16}}></div>
              <Form.Item style={{marginTop: 24}}>
                <Space>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={submitting}
                    disabled={submitting}
                    style={{
                      borderRadius: 6,
                      minWidth: 120,
                      height: 40,
                      fontWeight: 500
                    }}
                  >
                    {submitting ? '分析中...' : '开始分析'}
                  </Button>
                  <Button
                    htmlType="reset"
                    onClick={handleReset}
                    style={{
                      borderRadius: 6,
                      minWidth: 80,
                      height: 40
                    }}
                    disabled={submitting}
                  >
                    重置
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col xs={24} md={12} style={{height: '100%', display: 'flex', flexDirection: 'column'}}>
          <Card
            title={<Space><FileTextOutlined style={{color: '#1890ff'}}/>分析结果</Space>}
            style={{
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
              borderRadius: 8,
              marginBottom: 16,
              flex: 1,
              minHeight: '30%',
              display: 'flex',
              flexDirection: 'column'
            }}
            styles={{
              header: {borderBottom: '1px solid #f0f0f0', padding: '0 16px'},
              body: {padding: 16, flex: 1}
            }}
          >
            {chart?.genResult ? (
              <div style={{height: '100%', overflow: 'auto'}}>
                {renderAnalysisResult(chart.genResult)}
              </div>
            ) : (
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100%',
                flexDirection: 'column'
              }}>
                <Text type="secondary" style={{marginBottom: 8}}>
                  {submitting ? '正在分析数据...' : '提交分析后，结果将显示在这里'}
                </Text>
                {submitting && <Spin/>}
              </div>
            )}
          </Card>

          <Card
            title={<Space><BarChartOutlined style={{color: '#1890ff'}}/>可视化图表</Space>}
            style={{
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
              borderRadius: 8,
              flex: 1,
              minHeight: '50%',
              display: 'flex',
              flexDirection: 'column'
            }}
            styles={{
              header: {borderBottom: '1px solid #f0f0f0', padding: '0 16px'},
              body: {padding: 16, flex: 1}
            }}
          >
            {submitting && !option ? (
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100%',
                flexDirection: 'column'
              }}>
                <ChartGenerating />
              </div>
            ) : option ? (
              <div style={{height: '100%', display: 'flex', flexDirection: 'column'}}>
                <div style={{flex: 1, minHeight: 300}}>
                  <ReactECharts
                    option={option}
                    style={{height: '100%', width: '100%'}}
                    opts={{renderer: 'svg'}}
                  />
                </div>
              </div>
            ) : (
              chartError ? (
                <div style={{height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
                  <ChartError error={chartError}/>
                </div>
              ) : (
                <div style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  height: '100%',
                  flexDirection: 'column'
                }}>
                  <Text type="secondary">
                    分析完成后，图表将显示在这里
                  </Text>
                </div>
              )
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AddChart;
