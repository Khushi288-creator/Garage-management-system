import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

interface RevenueChartProps {
  data: Array<{ month: string; revenue: number; services: number }>;
}

const RevenueChart = ({ data }: RevenueChartProps) => (
  <ResponsiveContainer width="100%" height="90%">
    <LineChart data={data}>
      <CartesianGrid strokeDasharray="3 3" stroke="#E6EBF0" />
      <XAxis dataKey="month" />
      <YAxis />
      <Tooltip />
      <Legend />
      <Line type="monotone" dataKey="revenue" stroke="#0B3D5C" strokeWidth={3} activeDot={{ r: 7 }} />
      <Line type="monotone" dataKey="services" stroke="#E39B2B" strokeWidth={3} />
    </LineChart>
  </ResponsiveContainer>
);

export default RevenueChart;
