/**
 * 日志查看器组件
 * 用于查看和导出应用日志
 */

import { Card, Button, Table, Space, Tag, DatePicker, Select, Input } from 'antd';
import { DownloadOutlined, ClearOutlined, SearchOutlined } from '@ant-design/icons';
import { logger } from '@/utils/logger';
import { useEffect, useState, useMemo } from 'react';
import type { LogEntry } from '@/utils/logger';
import dayjs, { Dayjs } from 'dayjs';
import type { ColumnsType } from 'antd/es/table';

const { RangePicker } = DatePicker;
const { Option } = Select;

export const LogViewer = () => {
  const [allLogs, setAllLogs] = useState<LogEntry[]>([]);
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(null);
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [searchText, setSearchText] = useState<string>('');

  useEffect(() => {
    // 定期更新日志
    const interval = setInterval(() => {
      const logs = logger.getLogs();
      // 按时间倒序排序
      const sortedLogs = [...logs].sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
      setAllLogs(sortedLogs);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleDownload = () => {
    logger.downloadLogs();
  };

  // 过滤日志
  const filteredLogs = useMemo(() => {
    let filtered = [...allLogs];

    // 日期范围筛选
    if (dateRange && dateRange[0] && dateRange[1]) {
      const start = dateRange[0].startOf('day').toDate();
      const end = dateRange[1].endOf('day').toDate();
      filtered = filtered.filter(log => {
        const logDate = new Date(log.timestamp);
        return logDate >= start && logDate <= end;
      });
    }

    // 级别筛选
    if (levelFilter !== 'all') {
      filtered = filtered.filter(log => log.level === levelFilter);
    }

    // 搜索文本筛选
    if (searchText.trim()) {
      const searchLower = searchText.toLowerCase();
      filtered = filtered.filter(log => 
        log.message.toLowerCase().includes(searchLower) ||
        JSON.stringify(log.data || {}).toLowerCase().includes(searchLower)
      );
    }

    return filtered;
  }, [allLogs, dateRange, levelFilter, searchText]);

  const handleClear = () => {
    logger.clear();
    setAllLogs([]);
    setDateRange(null);
    setLevelFilter('all');
    setSearchText('');
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'error':
        return 'red';
      case 'warn':
        return 'orange';
      case 'info':
        return 'blue';
      case 'debug':
        return 'gray';
      default:
        return 'default';
    }
  };

  const formatData = (data: any): string => {
    if (!data) return '';
    try {
      return JSON.stringify(data, null, 2);
    } catch {
      return String(data);
    }
  };

  const columns: ColumnsType<LogEntry> = [
    {
      title: '时间',
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 180,
      fixed: 'left',
      sorter: (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
      defaultSortOrder: 'descend',
      render: (text: string) => (
        <span className="text-xs font-mono">
          {dayjs(text).format('YYYY-MM-DD HH:mm:ss')}
        </span>
      ),
    },
    {
      title: '级别',
      dataIndex: 'level',
      key: 'level',
      width: 100,
      filters: [
        { text: 'ERROR', value: 'error' },
        { text: 'WARN', value: 'warn' },
        { text: 'INFO', value: 'info' },
        { text: 'DEBUG', value: 'debug' },
      ],
      onFilter: (value, record) => record.level === value,
      render: (level: string) => (
        <Tag color={getLevelColor(level)} className="font-semibold">
          {level.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: '消息',
      dataIndex: 'message',
      key: 'message',
      width: 200,
      ellipsis: {
        showTitle: true,
      },
      render: (text: string) => (
        <span className="text-sm" title={text}>
          {text}
        </span>
      ),
    },
    {
      title: '数据',
      dataIndex: 'data',
      key: 'data',
      width: 600,
      render: (data: any) => {
        if (!data) return <span className="text-gray-400">-</span>;
        const formatted = formatData(data);
        return (
          <div className="max-h-32 overflow-auto">
            <pre className="text-xs font-mono bg-gray-50 p-2 rounded border border-gray-200 whitespace-pre-wrap break-words">
              {formatted}
            </pre>
          </div>
        );
      },
    },
  ];

  return (
    <Card
      title="应用日志"
      extra={
        <Space>
          <Button icon={<DownloadOutlined />} onClick={handleDownload}>
            导出日志
          </Button>
          <Button icon={<ClearOutlined />} onClick={handleClear} danger>
            清空日志
          </Button>
        </Space>
      }
    >
      {/* 筛选栏 */}
      <div className="mb-4 space-y-3">
        <Space wrap size="middle">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">日期范围:</span>
            <RangePicker
              value={dateRange}
              onChange={(dates) => setDateRange(dates as [Dayjs | null, Dayjs | null] | null)}
              format="YYYY-MM-DD"
              allowClear
              placeholder={['开始日期', '结束日期']}
            />
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">日志级别:</span>
            <Select
              value={levelFilter}
              onChange={setLevelFilter}
              style={{ width: 120 }}
            >
              <Option value="all">全部</Option>
              <Option value="error">ERROR</Option>
              <Option value="warn">WARN</Option>
              <Option value="info">INFO</Option>
              <Option value="debug">DEBUG</Option>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">搜索:</span>
            <Input
              placeholder="搜索消息或数据内容"
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
              style={{ width: 250 }}
            />
          </div>

          {(dateRange || levelFilter !== 'all' || searchText) && (
            <Button
              size="small"
              onClick={() => {
                setDateRange(null);
                setLevelFilter('all');
                setSearchText('');
              }}
            >
              清除筛选
            </Button>
          )}
        </Space>
      </div>

      {/* 统计信息 */}
      <div className="mb-3 text-sm text-gray-600">
        显示 {filteredLogs.length} / {allLogs.length} 条日志
        {filteredLogs.length !== allLogs.length && (
          <span className="ml-2 text-blue-600">
            (已筛选)
          </span>
        )}
      </div>

      {/* 日志表格 */}
      <Table
        columns={columns}
        dataSource={filteredLogs}
        rowKey={(record, index) => `${record.timestamp}-${index}`}
        pagination={{
          pageSize: 50,
          showSizeChanger: true,
          showTotal: (total) => `共 ${total} 条日志`,
          pageSizeOptions: ['20', '50', '100', '200'],
        }}
        scroll={{ x: 1100, y: 500 }}
        size="small"
        bordered
      />
    </Card>
  );
};

