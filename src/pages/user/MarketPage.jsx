import React, { useMemo, useState } from 'react';
import { BarChart3, DollarSign, Tag, Layers, Home, Key } from 'lucide-react';
import MarketHeader from '../../components/features/market/MarketHeader';
import MarketFilters from '../../components/features/market/MarketFilters';
import MarketStatCard from '../../components/features/market/MarketStatCard';
import MarketColumnChartCard from '../../components/features/market/MarketColumnChartCard';
import MarketPieChartCard from '../../components/features/market/MarketPieChartCard';
import MarketAreaComparison from '../../components/features/market/MarketAreaComparison';
import Button from '../../components/ui/Button';
import { useMarketAnalyticsQuery } from '../../hooks/queries/useMarketQueries';
import { marketService } from '../../services/marketService';

const formatNumber = (value) => Number(value).toLocaleString();

const MarketPage = () => {
  const [selectedArea, setSelectedArea] = useState('');
  const [activeStatus, setActiveStatus] = useState('All');
  const { data: response, isLoading: loading, error: queryError } = useMarketAnalyticsQuery(selectedArea, activeStatus);
  const marketData = response?.data;
  const error = queryError?.message;

  const handleExportCSV = () => {
    window.location.href = marketService.getExportUrl(selectedArea, activeStatus);
  };

  const statItems = useMemo(() => {
    if (!marketData) return [];
    const stats = marketData.summaryStats;
    return [
      { label: 'Total Transactions', value: formatNumber(stats.totalTransactions), Icon: BarChart3 },
      { label: 'Total Volume', value: `AED ${stats.totalValueBillionAed.toFixed(1)}B`, Icon: DollarSign },
      { label: 'Avg Price/sqft', value: `AED ${formatNumber(stats.avgPricePerSqft)}`, Icon: Tag },
      { label: 'Off-Plan', value: `${formatNumber(stats.offPlanSales)} (${Math.round((stats.offPlanSales / stats.totalTransactions) * 100)}%)`, Icon: Layers },
      { label: 'Ready', value: formatNumber(stats.readySales), Icon: Home },
      { label: 'Mortgage Rate', value: `${stats.mortgageRatePercentage}%`, Icon: Key },
    ];
  }, [marketData]);

  const [allAreas, setAllAreas] = useState(['All Areas']);
  React.useEffect(() => {
    if (marketData?.topAreas && marketData.topAreas.length > 1) {
      setAllAreas(['All Areas', ...marketData.topAreas.map(a => a.areaName)]);
    }
  }, [marketData?.topAreas]);

  // Data for Chart: Top 10 Communities by Sales
  const topCommunitiesData = useMemo(() => {
    if (!marketData?.topAreas) return [];
    return marketData.topAreas.slice(0, 10).map((area) => ({
      label: area.areaName,
      sales: area.totalSales,
    }));
  }, [marketData]);

  // Data for Chart: Freehold vs Leasehold
  const freeholdLeaseholdData = useMemo(() => {
    if (!marketData?.summaryStats) return [];
    const stats = marketData.summaryStats;
    return [
      { name: 'Freehold', value: stats.freeholdPercentage },
      { name: 'Leasehold', value: 100 - stats.freeholdPercentage },
    ];
  }, [marketData]);

  // Data for Chart: Avg Price Distribution
  const priceDistributionData = useMemo(() => {
    if (!marketData?.priceDistribution) return [];
    return marketData.priceDistribution.map(item => ({
      label: item.range,
      value: item.count,
    }));
  }, [marketData]);

  // Data for Chart: Transaction Volume by Area
  const volumeByAreaData = useMemo(() => {
    if (!marketData?.topAreas) return [];
    return marketData.topAreas.slice(0, 8).map(area => ({
      label: area.areaName.split(' ').slice(0, 2).join(' '),
      sales: area.totalSales
    }));
  }, [marketData]);

  // Data for Chart: Avg Price/sqft by Area
  const priceSqftByAreaData = useMemo(() => {
    if (!marketData?.topAreas) return [];
    return marketData.topAreas.slice(0, 8).map(area => ({
      label: area.areaName.split(' ').slice(0, 2).join(' '),
      value: area.avgPricePerSqft
    }));
  }, [marketData]);

  // Data for Chart: Off-Plan vs Ready
  const offPlanReadyData = useMemo(() => {
    if (!marketData?.summaryStats) return [];
    const stats = marketData.summaryStats;
    return [
      { name: 'Off-Plan', value: stats.offPlanSales },
      { name: 'Ready', value: stats.readySales },
    ];
  }, [marketData]);

  // Data for Chart: Bedroom Demand Distribution
  const bedroomDemandData = useMemo(() => {
    if (!marketData?.bedroomDemand) return [];
    return marketData.bedroomDemand.map(item => ({
      label: item.roomType,
      value: item.count
    }));
  }, [marketData]);
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#fdfcf9] dark:bg-[#0a0d14]">
        <div className="text-[#c9a84c] text-lg font-semibold">Loading Market Data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#fdfcf9] dark:bg-[#0a0d14]">
        <div className="text-red-500 text-lg font-semibold">{error}</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 py-6 pb-12 min-h-screen bg-[#fdfcf9] dark:bg-[#0a0d14] transition-colors duration-300">
      <div className="max-w-full mx-auto w-full px-6 lg:px-10 space-y-8">
        
        {/* Header */}
        <MarketHeader
          title="Dubai Market Data"
          subtitle={`Real-time analytics from ${formatNumber(marketData?.summaryStats?.totalTransactions || 0)} DLD transactions`}
        />

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {statItems.map((item) => (
            <MarketStatCard key={item.label} label={item.label} value={item.value} Icon={item.Icon} />
          ))}
        </div>

        {/* Filters Row */}
        <MarketFilters
          areas={allAreas}
          selectedArea={selectedArea}
          activeStatus={activeStatus}
          onAreaChange={setSelectedArea}
          onStatusChange={setActiveStatus}
        >
          <Button variant="goldOutline" size="md" onClick={handleExportCSV}>Export CSV</Button>
        </MarketFilters>

        {/* First Row of Charts (2x Grid) */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <MarketColumnChartCard
            title="Transaction Volume by Area"
            data={volumeByAreaData}
            xKey="label"
            dataKey="sales"
            colors={['#a38847']}
            valueFormatter={(val) => formatNumber(val)}
          />
          <MarketColumnChartCard
            title="Avg Price/sqft by Area"
            data={priceSqftByAreaData}
            xKey="label"
            dataKey="value"
            colors={['#c9a84c']}
            valueFormatter={(val) => `AED ${formatNumber(val)}`}
          />
        </div>

        {/* Second Row of Charts (2x Grid) */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <MarketPieChartCard
            title="Off-Plan vs Ready"
            data={offPlanReadyData}
            colors={['#a38847', '#e2e8f0']}
          />
          <MarketColumnChartCard
            title="Bedroom Demand Distribution"
            data={bedroomDemandData}
            xKey="label"
            dataKey="value"
            colors={['#b59a4e']}
            valueFormatter={(val) => formatNumber(val)}
          />
        </div>

        {/* Third Row of Charts (2x Grid) */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <MarketColumnChartCard
            title="Top 10 Communities by Sales"
            data={topCommunitiesData}
            xKey="label"
            dataKey="sales"
            colors={['#cbb86d', '#b59a4e', '#9f863a', '#8b752f', '#7b672e', '#6c5f2d', '#8b7839', '#a48945', '#c0a05c', '#d2b869']}
            valueFormatter={(value) => formatNumber(value)}
          />
          <MarketPieChartCard
            title="Freehold vs Leasehold"
            data={freeholdLeaseholdData}
            colors={['#10b981', '#60a5fa']}
          />
        </div>

        {/* Fourth Row (Full Width Price Distribution) */}
        <div className="grid grid-cols-1 gap-5">
          <MarketColumnChartCard
            title="Avg Price Distribution"
            subtitle="Across all areas"
            data={priceDistributionData}
            xKey="label"
            dataKey="value"
            colors={['#a38847', '#b59a4e', '#c9a84c', '#d4c28a', '#e5d9b5']}
            valueFormatter={(value) => value.toLocaleString()}
          />
        </div>

        {/* Data Sections: Comparison & Table */}
        <div className="animate-in slide-in-from-bottom-4 duration-700 delay-300">
          <MarketAreaComparison data={marketData?.areaComparisonMetrics} />
        </div>
      </div>
    </div>
  );
};

export default MarketPage;
