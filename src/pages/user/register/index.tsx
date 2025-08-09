import {LockOutlined, UserOutlined} from '@ant-design/icons';
import {LoginForm, ProFormText} from '@ant-design/pro-components';
import {FormattedMessage, Helmet, useIntl, useModel} from '@umijs/max';
import {App, Tabs} from 'antd';
import React, {useState} from 'react';
import {Footer} from '@/components';
import Settings from '../../../../config/defaultSettings';
import {userRegisterUsingPost} from "@/services/AI_BI/userController";
// 导入共享组件和方法
import {Lang, UserErrorMessage, useUserLayoutStyles} from '@/components/UserLayout';

const Register: React.FC = () => {
  const [userRegisterState, setUserRegisterState] = useState<API.UserRegisterRequest>({});
  const [type, setType] = useState<string>('account');
  const {initialState, setInitialState} = useModel('@@initialState');
  const {styles} = useUserLayoutStyles(); // 使用共享样式
  const {message} = App.useApp();
  const intl = useIntl();

  const handleSubmit = async (values: API.UserRegisterRequest) => {
    try {
      // 确认密码检查
      if (values.userPassword !== values.checkPassword) {
        message.error(intl.formatMessage({
          id: 'pages.register.password.twice',
          defaultMessage: '两次输入的密码不一致',
        }));
        return;
      }

      // 注册
      const msg = await userRegisterUsingPost({...values});
      if (msg.code === 0) {
        const defaultRegisterSuccessMessage = intl.formatMessage({
          id: 'pages.register.success',
          defaultMessage: '注册成功！',
        });
        message.success(defaultRegisterSuccessMessage);
        // 注册成功后跳转到首页
        // 添加延迟以确保用户看到成功消息
        setTimeout(() => {
          window.location.href = '/';
        }, 1000); // 延迟1秒后跳转
        return;
      } else {
        message.error(msg.message);
      }
    } catch (error) {
      const defaultRegisterFailureMessage = intl.formatMessage({
        id: 'pages.register.failure',
        defaultMessage: '注册失败',
      });
      console.log(error);
      message.error(defaultRegisterFailureMessage);
    }
  };
  const {status, type: registerType} = userRegisterState;

  return (
    <div className={styles.container}>
      <Helmet>
        <title>
          {intl.formatMessage({
            id: 'menu.register',
            defaultMessage: '注册页',
          })}
          {Settings.title && ` - ${Settings.title}`}
        </title>
      </Helmet>
      <Lang/>
      <div
        style={{
          flex: '1',
          padding: '32px 0',
        }}
      >
        <LoginForm
          contentStyle={{
            minWidth: 280,
            maxWidth: '75vw',
          }}
          logo={<img alt="logo" src="/logo.svg"/>}
          title="Laow智能 BI"
          subTitle={intl.formatMessage({
            id: 'pages.layouts.userLayout.title',
          })}
          initialValues={{
            autoLogin: true,
          }}
          submitter={{
            searchConfig: {
              submitText: intl.formatMessage({
                id: 'pages.register.submit',
                defaultMessage: '注册',
              })
            }
          }}
          onFinish={async (values) => {
            await handleSubmit(values as API.UserRegisterRequest);
          }}
        >
          <Tabs
            activeKey={type}
            onChange={setType}
            centered
            items={[
              {
                key: 'account',
                label: intl.formatMessage({
                  id: 'pages.register.accountRegister.tab',
                  defaultMessage: '用户注册',
                }),
              },
            ]}
          />

          {status === 'error' && registerType === 'account' && (
            <UserErrorMessage
              content={intl.formatMessage({
                id: 'pages.register.accountRegister.errorMessage',
                defaultMessage: '注册失败，请检查输入信息',
              })}
            />
          )}
          {type === 'account' && (
            <>
              <ProFormText
                name="userAccount"
                fieldProps={{
                  size: 'large',
                  prefix: <UserOutlined/>,
                }}
                placeholder={intl.formatMessage({
                  id: 'pages.register.username.placeholder',
                  defaultMessage: '请输入用户名',
                })}
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.register.username.required"
                        defaultMessage="请输入用户名!"
                      />
                    ),
                  },
                ]}
              />
              <ProFormText.Password
                name="userPassword"
                fieldProps={{
                  size: 'large',
                  prefix: <LockOutlined/>,
                }}
                placeholder={intl.formatMessage({
                  id: 'pages.register.password.placeholder',
                  defaultMessage: '请输入密码',
                })}
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.register.password.required"
                        defaultMessage="请输入密码！"
                      />
                    ),
                  },
                ]}
              />
              <ProFormText.Password
                name="checkPassword"
                fieldProps={{
                  size: 'large',
                  prefix: <LockOutlined/>,
                }}
                placeholder={intl.formatMessage({
                  id: 'pages.register.password.check.placeholder',
                  defaultMessage: '请再次输入密码',
                })}
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.register.password.check.required"
                        defaultMessage="请再次输入密码！"
                      />
                    ),
                  },
                ]}
              />
            </>
          )}
          <div
            style={{
              marginBottom: 24,
            }}
          >
            <a
              onClick={() => {
                // 跳转到登录页面
                window.location.href = '/user/login';
              }}
            >
              <FormattedMessage id="pages.register.login" defaultMessage="已有账号？立即登录"/>
            </a>
          </div>
        </LoginForm>
      </div>
      <Footer/>
    </div>
  );
};

export default Register;
