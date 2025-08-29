import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import axios from 'axios';
import Layout from '../components/Layout';
import API_ENDPOINTS from '../config/api';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [showOrgSetup, setShowOrgSetup] = useState(false);
  const [orgMode, setOrgMode] = useState('create');
  const [orgFormData, setOrgFormData] = useState({ name: '', slug: '', description: '' });
  const [joinOrgName, setJoinOrgName] = useState('');
  const queryClient = useQueryClient();

  const { data: organization } = useQuery(
    'currentOrganization',
    () => axios.get(API_ENDPOINTS.ORGANIZATIONS.ME).then(res => res.data),
    { retry: false }
  );

  const { data: services, isLoading: servicesLoading } = useQuery(
    'services',
    () => axios.get(API_ENDPOINTS.SERVICES.BASE).then(res => res.data),
    { enabled: !!organization }
  );

  const { data: incidents, isLoading: incidentsLoading } = useQuery(
    'incidents',
    () => axios.get(API_ENDPOINTS.INCIDENTS.BASE).then(res => res.data),
    { enabled: !!organization }
  );

  const createOrgMutation = useMutation(
    (orgData) => axios.post(API_ENDPOINTS.ORGANIZATIONS.BASE, orgData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('currentOrganization');
        setShowOrgSetup(false);
        setOrgFormData({ name: '', slug: '', description: '' });
      }
    }
  );

  const joinOrgMutation = useMutation(
    (joinData) => axios.post(API_ENDPOINTS.ORGANIZATIONS.JOIN_BY_NAME, joinData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('currentOrganization');
        setShowOrgSetup(false);
        setJoinOrgName('');
      }
    }
  );

  const handleCreateOrg = (e) => {
    e.preventDefault();
    createOrgMutation.mutate(orgFormData);
  };

  const handleJoinOrg = (e) => {
    e.preventDefault();
    joinOrgMutation.mutate(joinOrgName);
  };

  const handleOrgNameChange = (e) => {
    const name = e.target.value;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    setOrgFormData({ ...orgFormData, name, slug });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'operational':
        return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'degraded':
        return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'partial_outage':
        return 'text-red-700 bg-red-50 border-red-200';
      case 'major_outage':
        return 'text-red-700 bg-red-50 border-red-200';
      default:
        return 'text-gray-700 bg-gray-50 border-gray-200';
    }
  };

  const getIncidentStatusColor = (status) => {
    switch (status) {
      case 'investigating':
        return 'text-red-700 bg-red-50 border-red-200';
      case 'identified':
        return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'monitoring':
        return 'text-blue-700 bg-blue-50 border-blue-200';
      case 'resolved':
        return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      default:
        return 'text-gray-700 bg-gray-50 border-gray-200';
    }
  };

  if (servicesLoading || incidentsLoading) {
    return (
      <Layout>
        <div className="px-4 py-6 sm:px-0">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 bg-gray-200 rounded-xl"></div>
              ))}
            </div>
            <div className="h-64 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
      </Layout>
    );
  }

  const activeIncidents = incidents?.filter(incident => incident.status !== 'resolved') || [];
  const operationalServices = services?.filter(service => service.status === 'operational').length || 0;
  const totalServices = services?.length || 0;

  // Show organization setup if no organization
  if (!organization && !showOrgSetup) {
    return (
      <Layout>
        <div className="px-6 py-8">
          <div className="max-w-2xl mx-auto text-center">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-8 h-8 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4zM18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Welcome to StatusPage!</h2>
              <p className="text-gray-600 mb-8">
                To get started, you can create a new organization or join an existing one.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => { setOrgMode('create'); setShowOrgSetup(true); }}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                >
                  Create Organization
                </button>
                <button
                  onClick={() => { setOrgMode('join'); setShowOrgSetup(true); }}
                  className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                >
                  Join Organization
                </button>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // Show organization setup form
  if (showOrgSetup) {
    return (
      <Layout>
        <div className="px-6 py-8">
          <div className="max-w-lg mx-auto">
            <div className="bg-white rounded-lg shadow border border-gray-200">
              <div className="px-8 py-6 text-center">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  {orgMode === 'create' ? 'Create Organization' : 'Join Organization'}
                </h2>
                <p className="text-gray-600">
                  {orgMode === 'create' ? 'Set up your new organization' : 'Join an existing organization'}
                </p>
              </div>

              <div className="px-8 py-6">
                {orgMode === 'create' ? (
                  <form onSubmit={handleCreateOrg} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Organization Name
                      </label>
                      <input
                        type="text"
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        placeholder="My Company"
                        value={orgFormData.name}
                        onChange={handleOrgNameChange}
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        URL Slug
                      </label>
                      <div className="flex rounded-md border border-gray-300 focus-within:ring-blue-500 focus-within:border-blue-500">
                        <span className="inline-flex items-center px-3 bg-gray-50 text-gray-500 text-sm border-r border-gray-300">
                          status.com/
                        </span>
                        <input
                          type="text"
                          required
                          className="flex-1 px-3 py-2 border-0 rounded-r-md focus:ring-0 focus:outline-none"
                          placeholder="my-company"
                          value={orgFormData.slug}
                          onChange={(e) => setOrgFormData({ ...orgFormData, slug: e.target.value })}
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Description <span className="text-gray-400 font-normal">(Optional)</span>
                      </label>
                      <textarea
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 resize-none"
                        placeholder="Brief description of your organization"
                        value={orgFormData.description}
                        onChange={(e) => setOrgFormData({ ...orgFormData, description: e.target.value })}
                      />
                    </div>

                    <div className="flex space-x-3">
                      <button
                        type="button"
                        onClick={() => setShowOrgSetup(false)}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={createOrgMutation.isLoading}
                        className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
                      >
                        {createOrgMutation.isLoading ? 'Creating...' : 'Create'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleJoinOrg} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Organization Name
                      </label>
                      <input
                        type="text"
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Enter organization name"
                        value={joinOrgName}
                        onChange={(e) => setJoinOrgName(e.target.value)}
                      />
                      <p className="text-sm text-gray-500 mt-1">
                        Enter the exact name of the organization you want to join
                      </p>
                    </div>

                    <div className="flex space-x-3">
                      <button
                        type="button"
                        onClick={() => setShowOrgSetup(false)}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={joinOrgMutation.isLoading}
                        className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
                      >
                        {joinOrgMutation.isLoading ? 'Joining...' : 'Join'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
              <p className="text-gray-600">
                Monitor your services and track incidents in real-time
              </p>
              {organization && (
                <p className="text-sm text-blue-600 mt-1">
                  Organization: {organization.name}
                </p>
              )}
            </div>
            {organization && (
              <div className="flex space-x-2">
                <button
                  onClick={() => { setOrgMode('create'); setShowOrgSetup(true); }}
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Create New Org
                </button>
                <button
                  onClick={() => { setOrgMode('join'); setShowOrgSetup(true); }}
                  className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Join Organization
                </button>
              </div>
            )}
          </div>
        </div>

        {/* System Status Banner */}
        <div className={`mb-8 rounded-xl border-2 p-6 ${
          activeIncidents.length === 0 && operationalServices === totalServices
            ? 'bg-emerald-50 border-emerald-200' 
            : 'bg-amber-50 border-amber-200'
        }`}>
          <div className="flex items-center">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
              activeIncidents.length === 0 && operationalServices === totalServices
                ? 'bg-emerald-100' : 'bg-amber-100'
            }`}>
              {activeIncidents.length === 0 && operationalServices === totalServices ? (
                <svg className="w-6 h-6 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-6 h-6 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              )}
            </div>
            <div className="ml-4">
              <h2 className={`text-xl font-semibold ${
                activeIncidents.length === 0 && operationalServices === totalServices
                  ? 'text-emerald-900' : 'text-amber-900'
              }`}>
                {activeIncidents.length === 0 && operationalServices === totalServices
                  ? 'All Systems Operational' : 'System Issues Detected'
                }
              </h2>
              <p className={`text-sm ${
                activeIncidents.length === 0 && operationalServices === totalServices
                  ? 'text-emerald-700' : 'text-amber-700'
              }`}>
                {activeIncidents.length === 0 && operationalServices === totalServices
                  ? 'All services are running smoothly' 
                  : `${activeIncidents.length} active incident${activeIncidents.length !== 1 ? 's' : ''} affecting services`
                }
              </p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Operational</p>
                <p className="text-2xl font-bold text-gray-900">{operationalServices}</p>
                <p className="text-xs text-gray-500">of {totalServices} services</p>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-warning-500 rounded-md flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Active Incidents
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {incidents?.filter(i => i.status !== 'resolved').length || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-primary-500 rounded-md flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Total Services
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {services?.length || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-gray-500 rounded-md flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Total Incidents
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {incidents?.length || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
