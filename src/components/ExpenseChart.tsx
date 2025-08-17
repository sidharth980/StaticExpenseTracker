import React, { useState, useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { CategoryTotal } from '../types/Transaction';
import { formatCurrency } from '../utils/currency';
import '../styles/Chart.css';

interface ExpenseChartProps {
  getCategoryTotals: (month?: string, splitOnly?: boolean) => CategoryTotal;
}

// Enhanced color palette - moved outside component to avoid recreating
const colors = [
  '#3b82f6', // Blue
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#ef4444', // Red
  '#8b5cf6', // Violet
  '#06b6d4', // Cyan
  '#84cc16', // Lime
  '#f97316', // Orange
  '#ec4899', // Pink
  '#6b7280'  // Gray
];

// Theme colors function - moved outside component to avoid recreation
const getThemeColors = () => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  return {
    textColor: isDark ? '#ffffff' : '#1a1a1a',
    backgroundColor: isDark ? '#1a1a1a' : '#ffffff',
    borderColor: isDark ? '#333' : '#e5e5e5',
    tooltipBg: isDark ? '#2a2a2a' : '#ffffff',
    tooltipBorder: isDark ? '#444' : '#e5e5e5'
  };
};

export const ExpenseChart: React.FC<ExpenseChartProps> = ({ getCategoryTotals }) => {
  const [selectedMonth, setSelectedMonth] = useState<string>(
    new Date().toISOString().slice(0, 7)
  );
  const [forceRender, setForceRender] = useState(0);
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  const categoryTotals = getCategoryTotals(selectedMonth);
  const labels = Object.keys(categoryTotals);
  const data = Object.values(categoryTotals);


  // Initialize and update chart
  useEffect(() => {
    if (!chartRef.current) {
      return;
    }

    // Check if container has dimensions
    const rect = chartRef.current.getBoundingClientRect();
    
    if (rect.width === 0 || rect.height === 0) {
      // Retry after a short delay
      const retryTimeout = setTimeout(() => {
        if (chartRef.current) {
          const newRect = chartRef.current.getBoundingClientRect();
          if (newRect.width > 0 && newRect.height > 0) {
            // Re-trigger this effect
            setSelectedMonth(prev => prev);
          }
        }
      }, 50);
      return () => clearTimeout(retryTimeout);
    }

    // Initialize chart if it doesn't exist
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current);
    }

    const themeColors = getThemeColors();
    
    // Prepare data for ECharts
    const chartData = labels.map((label, index) => ({
      name: label,
      value: data[index],
      itemStyle: {
        color: colors[index % colors.length]
      }
    }));

    const total = data.reduce((sum, value) => sum + value, 0);

    // If no data, clear the chart
    if (total === 0 || labels.length === 0) {
      chartInstance.current.clear();
      return;
    }


    const option = {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        backgroundColor: themeColors.tooltipBg,
        borderColor: themeColors.tooltipBorder,
        borderWidth: 1,
        textStyle: {
          color: themeColors.textColor,
          fontSize: 13
        },
        formatter: function(params: any) {
          const percentage = ((params.value / total) * 100).toFixed(1);
          return `<div style="padding: 4px 0;">
            <div style="font-weight: 600; margin-bottom: 4px;">${params.name}</div>
            <div>Amount: ${formatCurrency(params.value)}</div>
            <div>Percentage: ${percentage}%</div>
          </div>`;
        }
      },
      legend: {
        type: 'scroll',
        orient: 'horizontal',
        bottom: 0,
        left: 'center',
        textStyle: {
          color: themeColors.textColor,
          fontSize: 12,
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", sans-serif'
        },
        formatter: function(name: string) {
          const item = chartData.find(d => d.name === name);
          if (item) {
            const percentage = ((item.value / total) * 100).toFixed(1);
            return `${name} (${percentage}%)`;
          }
          return name;
        },
        pageIconColor: themeColors.textColor,
        pageIconInactiveColor: themeColors.borderColor,
        pageTextStyle: {
          color: themeColors.textColor
        }
      },
      series: [
        {
          name: 'Expenses',
          type: 'pie',
          radius: ['45%', '75%'],
          center: ['50%', '45%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 8,
            borderColor: themeColors.backgroundColor,
            borderWidth: 3
          },
          label: {
            show: false
          },
          emphasis: {
            scale: true,
            scaleSize: 10,
            itemStyle: {
              shadowBlur: 20,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.3)'
            }
          },
          labelLine: {
            show: false
          },
          data: chartData,
          animationType: 'scale',
          animationEasing: 'elasticOut',
          animationDelay: function (idx: number) {
            return Math.random() * 200;
          }
        }
      ]
    };

    chartInstance.current.setOption(option, true);
    
    // Force resize after setting option to ensure proper rendering
    setTimeout(() => {
      if (chartInstance.current) {
        chartInstance.current.resize();
      }
    }, 100);
  }, [selectedMonth, categoryTotals, labels, data, forceRender]);

  // Force re-render when data changes from empty to having values
  useEffect(() => {
    const hasData = labels.length > 0 && data.reduce((sum, val) => sum + val, 0) > 0;
    
    if (hasData) {
      // Small delay to ensure DOM is ready
      const timer = setTimeout(() => {
        setForceRender(prev => prev + 1);
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [labels.length, data.reduce((sum, val) => sum + val, 0)]);

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      chartInstance.current?.resize();
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Handle theme changes
  useEffect(() => {
    const handleThemeChange = () => {
      // Re-trigger the main chart effect when theme changes
      if (chartInstance.current && labels.length > 0) {
        const themeColors = getThemeColors();
        const chartData = labels.map((label, index) => ({
          name: label,
          value: data[index],
          itemStyle: {
            color: colors[index % colors.length]
          }
        }));

        const option = {
          backgroundColor: 'transparent',
          tooltip: {
            backgroundColor: themeColors.tooltipBg,
            borderColor: themeColors.tooltipBorder,
            textStyle: {
              color: themeColors.textColor
            }
          },
          legend: {
            textStyle: {
              color: themeColors.textColor
            },
            pageIconColor: themeColors.textColor,
            pageIconInactiveColor: themeColors.borderColor,
            pageTextStyle: {
              color: themeColors.textColor
            }
          },
          series: [{
            itemStyle: {
              borderColor: themeColors.backgroundColor
            },
            data: chartData
          }]
        };

        chartInstance.current.setOption(option, true);
      }
    };

    // Listen for theme changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'data-theme') {
          handleThemeChange();
        }
      });
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });

    return () => {
      observer.disconnect();
    };
  }, [labels, data]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (chartInstance.current) {
        chartInstance.current.dispose();
        chartInstance.current = null;
      }
    };
  }, []);

  return (
    <div className="section section-large">
      <div className="chart-header" style={{ display: 'flex', alignItems: 'center', marginBottom: '24px' }}>
        <span className="section-title" style={{ marginBottom: 0 }}>Monthly Breakdown</span>
        <select 
          className="month-selector"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
        >
          <option value={new Date().toISOString().slice(0, 7)}>
            {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </option>
          <option value={new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().slice(0, 7)}>
            {new Date(new Date().setMonth(new Date().getMonth() - 1)).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </option>
          <option value={new Date(new Date().setMonth(new Date().getMonth() - 2)).toISOString().slice(0, 7)}>
            {new Date(new Date().setMonth(new Date().getMonth() - 2)).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </option>
        </select>
      </div>
      <div className="chart-container">
        {labels.length === 0 ? (
          <div className="chart-no-data">
            No data for selected month
          </div>
        ) : (
          <div 
            ref={chartRef} 
            style={{ 
              width: '100%', 
              height: '100%',
              minHeight: '320px'
            }} 
          />
        )}
      </div>
    </div>
  );
};