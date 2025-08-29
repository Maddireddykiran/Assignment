import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from 'react-query';
import axios from 'axios';
import { formatDateTime, formatTimeAgo } from '../utils/dateUtils';
import API_ENDPOINTS from '../config/api';

const PublicStatusPage = () => {
  const { orgSlug } = useParams();
  const [wsConnection, setWsConnection] = useState(null);

  const { data: statusData, isLoading, refetch } = useQuery(
    ['publicStatus', orgSlug],
    () => axios.get(API_ENDPOINTS.PUBLIC.STATUS_PAGE(orgSlug)).then(res => res.data),
    {
      enabled: !!orgSlug,
      refetchInterval: 30000 // Refetch every 30 seconds
    }
  );

  // WebSocket connection for real-time updates
  useEffect(() => {
    if (orgSlug) {
      const ws = new WebSocket(API_ENDPOINTS.WEBSOCKET.STATUS_UPDATES(orgSlug));
      
      ws.onopen = () => {
        console.log('WebSocket connected');
        setWsConnection(ws);
      };

      ws.onmessage = (event) => {
        const message = JSON.parse(event.data);
        console.log('Received update:', message);
        // Refetch data when we receive updates
        refetch();
      };

      ws.onclose = () => {
        console.log('WebSocket disconnected');
        setWsConnection(null);
      };

      return () => {
        ws.close();
      };
    }
  }, [orgSlug, refetch]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'operational':
        return 'text-success-600';
      case 'degraded':
        return 'text-warning-600';
      case 'partial_outage':
        return 'text-danger-600';
      case 'major_outage':
        return 'text-danger-600';
      default:
        return 'text-gray-600';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'operational':
        return (
          <svg className="w-4 h-4 text-success-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        );
      case 'degraded':
        return (
          <svg className="w-4 h-4 text-warning-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        );
      default:
        return (
          <svg className="w-4 h-4 text-danger-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        );
    }
  };

  const getOverallStatus = () => {
    if (!statusData?.services || statusData.services.length === 0) {
      return { status: 'No services', color: 'text-gray-600' };
    }

    const statuses = statusData.services.map(s => s.status);
    
    if (statuses.includes('major_outage')) {
      return { status: 'Major Service Outage', color: 'text-danger-600' };
    }
    if (statuses.includes('partial_outage')) {
      return { status: 'Partial Service Outage', color: 'text-danger-600' };
    }
    if (statuses.includes('degraded')) {
      return { status: 'Degraded Performance', color: 'text-warning-600' };
    }
    if (statuses.every(s => s === 'operational')) {
      return { status: 'All Systems Operational', color: 'text-success-600' };
    }
    
    return { status: 'Mixed Status', color: 'text-warning-600' };
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (!statusData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Organization Not Found</h1>
          <p className="text-gray-600">The requested status page could not be found.</p>
        </div>
      </div>
    );
  }

  const overallStatus = getOverallStatus();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900">
              {statusData.organization.name} Status
            </h1>
            {statusData.organization.description && (
              <p className="mt-2 text-gray-600">{statusData.organization.description}</p>
            )}
            <div className="mt-4">
              <span className={`text-lg font-semibold ${overallStatus.color}`}>
                {overallStatus.status}
              </span>
              {wsConnection && (
                <span className="ml-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-success-100 text-success-800">
                  Live
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Active Incidents */}
        {statusData.active_incidents && statusData.active_incidents.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Active Incidents</h2>
            <div className="space-y-4">
              {statusData.active_incidents.map((incident) => (
                <div key={incident.id} className="bg-white border-l-4 border-danger-400 p-4 rounded-r-lg shadow">
                  <div className="flex items-start">
                    <div className="flex-1">
                      <h3 className="text-lg font-medium text-gray-900">{incident.title}</h3>
                      <p className="mt-1 text-sm text-gray-600">{incident.description}</p>
                      <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
                        <span>Status: {incident.status}</span>
                        <span>Type: {incident.incident_type}</span>
                        <span>Started: {new Date(incident.created_at).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Services Status */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Services</h2>
          <div className="bg-white shadow rounded-lg overflow-hidden">
            {statusData.services && statusData.services.length > 0 ? (
              <ul className="divide-y divide-gray-200">
                {statusData.services.map((service) => (
                  <li key={service.id} className="px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        {getStatusIcon(service.status)}
                        <div className="ml-3">
                          <h3 className="text-sm font-medium text-gray-900">{service.name}</h3>
                          {service.description && (
                            <p className="text-sm text-gray-500">{service.description}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center">
                        <span className={`text-sm font-medium ${getStatusColor(service.status)}`}>
                          {service.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-6 py-8 text-center">
                <p className="text-sm text-gray-500">No services configured.</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-sm text-gray-500">
          <p>Last updated: {new Date().toLocaleString()}</p>
          <p className="mt-1">Powered by StatusPage</p>
        </div>
      </div>
    </div>
  );
};

export default PublicStatusPage;
