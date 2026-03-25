import React from 'react';
import {QRCode, Space } from 'antd';
const QrcodeCard = ({value}) => {
  return (
    <Space vertical align="center">
      <QRCode value={value || '-'}  size={300} />
    </Space>
  );
};
export default QrcodeCard;