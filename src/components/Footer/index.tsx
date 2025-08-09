import {GithubOutlined} from '@ant-design/icons';
import {DefaultFooter} from '@ant-design/pro-components';
import React from 'react';
import {BlogLink, CSDNLink, GitHubLINk} from "@/constant";

const Footer: React.FC = () => {
  return (
    <DefaultFooter
      style={{
        background: 'none',
      }}
      copyright="Powered by Laow智能 BI"
      links={[
        {
          key: 'blog',
          title: 'Blog',
          href: BlogLink,
          blankTarget: true,
        },
        {
          key: 'github',
          title: <><GithubOutlined/>GitHub</>,
          href: GitHubLINk,
          blankTarget: true,
        },
        {
          key: 'csdn',
          title: 'CSDN',
          href: CSDNLink,
          blankTarget: true,
        },
      ]}
    />
  );
};

export default Footer;
