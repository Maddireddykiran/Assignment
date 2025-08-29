import React from 'react';
import { useQuery } from 'react-query';
import axios from 'axios';
import Layout from '../components/Layout';
import { formatDateTime, formatTimeAgo } from '../utils/dateUtils';

const StatusTimeline = () => {
  const { data: organization } = useQuery(
    'currentOrganization',
    () => axios.get('http://localhost:8000/api/organizations/me').then(res => res.data),
    { retry: false }
  );

  const { data: incidents, isLoading: incidentsLoading } = useQuery(
    'incidents',
    () => axios.get('http://localhost:8000/api/incidents/').then(res => res.data),
    { enabled: !!organization }
  );

  const { data: services, isLoading: servicesLoading } = useQuery(
    'services',
    () => axios.get('http://localhost:8000/api/services/').then(res => res.data),
    { enabled: !!organization }
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'operational':
        return 'text-success-600 bg-success-100';
      case 'degraded':
        return 'text-warning-600 bg-warning-100';
      case 'partial_outage':
        return 'text-danger-600 bg-danger-100';
      case 'major_outage':
        return 'text-danger-600 bg-danger-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getIncidentStatusColor = (status) => {
    switch (status) {
      case 'investigating':
        return 'text-danger-600 bg-danger-100';
      case 'identified':
        return 'text-warning-600 bg-warning-100';
      case 'monitoring':
        return 'text-primary-600 bg-primary-100';
      case 'resolved':
        return 'text-success-600 bg-success-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  // Combine and sort incidents and service status changes
  const timelineEvents = React.useMemo(() => {
    const events = [];

    // Add incidents
    if (incidents) {
      incidents.forEach(incident => {
        events.push({
          id: `incident-${incident.id}`,
          type: 'incident',
          title: incident.title,
          description: incident.description,
          status: incident.status,
          incident_type: incident.incident_type,
          timestamp: new Date(incident.created_at),
          data: incident
        });

        if (incident.resolved_at) {
          events.push({
            id: `incident-resolved-${incident.id}`,
            type: 'incident_resolved',
            title: `${incident.title} - Resolved`,
            description: 'This incident has been resolved',
            status: 'resolved',
            timestamp: new Date(incident.resolved_at),
            data: incident
          });
        }
      });
    }

    // Add service status changes (simulated - in real app, you'd have status history)
    if (services) {
      services.forEach(service => {
        events.push({
          id: `service-${service.id}`,
          type: 'service_status',
          title: `${service.name} Status Update`,
          description: `Service status changed to ${service.status.replace('_', ' ')}`,
          status: service.status,
          timestamp: new Date(service.updated_at || service.created_at),
          data: service
        });
      });
    }

    // Sort by timestamp (newest first)
    return events.sort((a, b) => b.timestamp - a.timestamp);
  }, [incidents, services]);

  const formatTimeAgo = (date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  const getEventIcon = (type) => {
    switch (type) {
      case 'incident':
        return (
          <div className="w-8 h-8 bg-danger-100 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-danger-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
        );
      case 'incident_resolved':
        return (
          <div className="w-8 h-8 bg-success-100 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-success-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
        );
      case 'service_status':
        return (
          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-primary-600" fill="currentColor" viewBox="0 0 20 20">
              <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
            </svg>
          </div>
        );
      default:
        return (
          <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
            <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
          </div>
        );
    }
  };

  if (incidentsLoading || servicesLoading) {
    return (
      <Layout>
        <div className="px-4 py-6 sm:px-0">
          <div className="animate-pulse space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="px-4 py-6 sm:px-0">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Status Timeline</h1>
          <p className="mt-1 text-sm text-gray-600">
            Recent incidents and status changes across all services
          </p>
        </div>

        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Recent Activity</h2>
          </div>
          
          {timelineEvents.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {timelineEvents.map((event, index) => (
                <div key={event.id} className="px-6 py-4">
                  <div className="flex items-start space-x-3">
                    {getEventIcon(event.type)}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-900">
                          {event.title}
                        </p>
                        <div className="flex items-center space-x-2">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            event.type === 'service_status' 
                              ? getStatusColor(event.status)
                              : getIncidentStatusColor(event.status)
                          }`}>
                            {event.status.replace('_', ' ')}
                          </span>
                          <span className="text-xs text-gray-500">
                            {formatTimeAgo(event.timestamp)}
                          </span>
                        </div>
                      </div>
                      <p className="mt-1 text-sm text-gray-600">
                        {event.description}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {event.timestamp.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-6 py-8 text-center">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No activity yet</h3>
              <p className="mt-1 text-sm text-gray-500">
                Status changes and incidents will appear here as they occur.
              </p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default StatusTimeline;
