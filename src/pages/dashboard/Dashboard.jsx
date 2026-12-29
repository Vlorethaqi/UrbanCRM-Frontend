
import { useEffect, useState } from 'react';
import {
    FiBriefcase,
    FiUsers,
    FiCalendar,
    FiTrendingUp
} from 'react-icons/fi';

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

import api from '../../services/api';
import './Dashboard.css';

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchDashboardStats = async () => {
            try {
                const response = await api.get('/api/dashboard/stats');
                setStats(response.data.data);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Unable to load dashboard statistics.'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardStats();
    }, []);

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'EUR',
            maximumFractionDigits: 0
        }).format(value || 0);
    };

    if (loading) {
        return <div className="dashboard-message">Loading dashboard...</div>;
    }

    if (error) {
        return <div className="dashboard-error">{error}</div>;
    }

    if (!stats) {
        return <div className="dashboard-message">No dashboard data available.</div>;
    }

    const cards = [
        {
            title: 'Total Businesses',
            value: stats.businesses.total,
            subtitle: `${stats.businesses.active} active businesses`,
            icon: <FiBriefcase />,
            color: 'blue'
        },
        {
            title: 'Total Contacts',
            value: stats.contacts.total,
            subtitle: 'Registered contacts',
            icon: <FiUsers />,
            color: 'purple'
        },
        {
            title: 'Total Activities',
            value: stats.activities.total,
            subtitle: `${stats.activities.pending} pending activities`,
            icon: <FiCalendar />,
            color: 'orange'
        },
        {
            title: 'Sales Opportunities',
            value: stats.opportunities.total,
            subtitle: `${stats.opportunities.won} won opportunities`,
            icon: <FiTrendingUp />,
            color: 'green'
        }
    ];

    return (
        <div className="dashboard-page">

            <div className="dashboard-heading">
                <div>
                    <span className="dashboard-eyebrow">OVERVIEW</span>
                    <h1>Dashboard</h1>
                    <p>Monitor your business performance and activities.</p>
                </div>
            </div>

            {/* STATISTICS CARDS */}

            <div className="stats-grid">
                {cards.map((card) => (
                    <div className="stat-card" key={card.title}>
                        <div className="stat-card-top">
                            <span>{card.title}</span>
                            <div className={`stat-icon ${card.color}`}>
                                {card.icon}
                            </div>
                        </div>

                        <h2>{card.value}</h2>
                        <p>{card.subtitle}</p>
                    </div>
                ))}
            </div>

            {/* CHARTS */}

            <div className="dashboard-charts">

                <div className="dashboard-panel">
                    <div className="panel-heading">
                        <div>
                            <h3>Opportunities by Stage</h3>
                            <p>Distribution of sales opportunities</p>
                        </div>
                    </div>

                    {stats.opportunities.by_stage.length > 0 ? (
                        <div className="chart-container">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={stats.opportunities.by_stage}
                                    margin={{
                                        top: 10,
                                        right: 10,
                                        left: -20,
                                        bottom: 5
                                    }}
                                >
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                    />
                                    <XAxis
                                        dataKey="stage"
                                        tick={{ fontSize: 11 }}
                                    />
                                    <YAxis allowDecimals={false} />
                                    <Tooltip />
                                    <Bar
                                        dataKey="count"
                                        fill="#4776e6"
                                        radius={[5, 5, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="empty-chart">
                            No opportunities available yet.
                        </div>
                    )}
                </div>

                <div className="dashboard-panel">
                    <div className="panel-heading">
                        <div>
                            <h3>Activity Overview</h3>
                            <p>Current activity status</p>
                        </div>
                    </div>

                    <div className="activity-overview">
                        <div className="activity-row">
                            <span>Pending</span>
                            <strong>{stats.activities.pending}</strong>
                        </div>

                        <div className="activity-progress">
                            <div
                                className="progress-fill pending-fill"
                                style={{
                                    width: stats.activities.total
                                        ? `${stats.activities.pending / stats.activities.total * 100}%`
                                        : '0%'
                                }}
                            />
                        </div>

                        <div className="activity-row">
                            <span>Completed</span>
                            <strong>{stats.activities.completed}</strong>
                        </div>

                        <div className="activity-progress">
                            <div
                                className="progress-fill completed-fill"
                                style={{
                                    width: stats.activities.total
                                        ? `${stats.activities.completed / stats.activities.total * 100}%`
                                        : '0%'
                                }}
                            />
                        </div>

                        <div className="activity-row">
                            <span>Overdue</span>
                            <strong>{stats.activities.overdue}</strong>
                        </div>

                        <div className="activity-progress">
                            <div
                                className="progress-fill overdue-fill"
                                style={{
                                    width: stats.activities.total
                                        ? `${stats.activities.overdue / stats.activities.total * 100}%`
                                        : '0%'
                                }}
                            />
                        </div>
                    </div>
                </div>

            </div>

            {/* PIPELINE SUMMARY */}

            <div className="pipeline-card">
                <div>
                    <span>Active Sales Pipeline</span>
                    <h2>{formatCurrency(stats.opportunities.pipeline_value)}</h2>
                </div>

                <div className="pipeline-icon">
                    <FiTrendingUp />
                </div>
            </div>

        </div>
    );
};

export default Dashboard;
