import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import axios from 'axios';
import Layout from '../components/Layout';
import API_ENDPOINTS from '../config/api';

const Services = () => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const queryClient = useQueryClient();

  const { data: organization } = useQuery(
    'currentOrganization',
    () => axios.get(API_ENDPOINTS.ORGANIZATIONS.ME).then(res => res.data),
    { retry: false }
  );

  const { data: services, isLoading } = useQuery(
    'services',
    () => axios.get(API_ENDPOINTS.SERVICES.BASE).then(res => res.data),
    { enabled: !!organization }
  );

  const createMutation = useMutation(
    (serviceData) => axios.post(API_ENDPOINTS.SERVICES.BASE, serviceData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('services');
        setShowCreateForm(false);
      }
    }
  );

  const updateMutation = useMutation(
    ({ id, data }) => axios.put(API_ENDPOINTS.SERVICES.BY_ID(id), data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('services');
        setEditingService(null);
      }
    }
  );

  const deleteMutation = useMutation(
    (id) => axios.delete(API_ENDPOINTS.SERVICES.BY_ID(id)),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('services');
      }
    }
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'operational':
        return 'bg-success-100 text-success-800';
      case 'degraded':
        return 'bg-warning-100 text-warning-800';
      case 'partial_outage':
        return 'bg-danger-100 text-danger-800';
      case 'major_outage':
        return 'bg-danger-100 text-danger-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const ServiceForm = ({ service, onSubmit, onCancel }) => {
    const [formData, setFormData] = useState({
      name: service?.name || '',
      description: service?.description || '',
      status: service?.status || 'operational'
    });

    const handleSubmit = (e) => {
      e.preventDefault();
      onSubmit(formData);
    };

    return (
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          {service ? 'Edit Service' : 'Create New Service'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Name</label>
            <input
              type="text"
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Status</label>
            <select
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="operational">Operational</option>
              <option value="degraded">Degraded Performance</option>
              <option value="partial_outage">Partial Outage</option>
              <option value="major_outage">Major Outage</option>
            </select>
          </div>
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
            >
              {service ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    );
  };

  return (
    <Layout>
      <div className="px-4 py-6 sm:px-0">
        <div className="sm:flex sm:items-center">
          <div className="sm:flex-auto">
            <h1 className="text-2xl font-bold text-gray-900">Services</h1>
            <p className="mt-2 text-sm text-gray-700">
              Manage your services and their current status
            </p>
          </div>
          <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
            <button
              type="button"
              onClick={() => setShowCreateForm(true)}
              className="inline-flex items-center justify-center rounded-md border border-transparent bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700"
            >
              Add Service
            </button>
          </div>
        </div>

        {showCreateForm && (
          <div className="mt-6">
            <ServiceForm
              onSubmit={(data) => createMutation.mutate(data)}
              onCancel={() => setShowCreateForm(false)}
            />
          </div>
        )}

        {editingService && (
          <div className="mt-6">
            <ServiceForm
              service={editingService}
              onSubmit={(data) => updateMutation.mutate({ id: editingService.id, data })}
              onCancel={() => setEditingService(null)}
            />
          </div>
        )}

        <div className="mt-6">
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
                {isLoading ? (
                  <div className="bg-white px-6 py-4">
                    <div className="animate-pulse space-y-4">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="h-4 bg-gray-200 rounded"></div>
                      ))}
                    </div>
                  </div>
                ) : services && services.length > 0 ? (
                  <ul className="divide-y divide-gray-200">
                    {services.map((service) => (
                      <li key={service.id} className="px-6 py-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-3">
                              <div className="flex-1">
                                <p className="text-sm font-medium text-gray-900 truncate">
                                  {service.name}
                                </p>
                                {service.description && (
                                  <p className="text-sm text-gray-500 truncate">
                                    {service.description}
                                  </p>
                                )}
                                <p className="text-xs text-gray-400 mt-1">
                                  Updated: {new Date(service.updated_at || service.created_at).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-4">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(service.status)}`}>
                              {service.status.replace('_', ' ')}
                            </span>
                            <div className="flex space-x-2">
                              <button
                                onClick={() => setEditingService(service)}
                                className="text-primary-600 hover:text-primary-900 text-sm font-medium"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => {
                                  if (window.confirm('Are you sure you want to delete this service?')) {
                                    deleteMutation.mutate(service.id);
                                  }
                                }}
                                className="text-danger-600 hover:text-danger-900 text-sm font-medium"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="px-6 py-8 text-center">
                    <p className="text-sm text-gray-500">No services found. Create your first service to get started.</p>
                  </div>
                )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Services;
