import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import axios from 'axios';
import Layout from '../components/Layout';
import { formatDateTime, formatTimeAgo } from '../utils/dateUtils';
import API_ENDPOINTS from '../config/api';

const Incidents = () => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const queryClient = useQueryClient();

  const { data: organization } = useQuery(
    'currentOrganization',
    () => axios.get(API_ENDPOINTS.ORGANIZATIONS.ME).then(res => res.data),
    { retry: false }
  );

  const { data: incidents, isLoading } = useQuery(
    'incidents',
    () => axios.get(API_ENDPOINTS.INCIDENTS.BASE).then(res => res.data),
    { enabled: !!organization }
  );

  const { data: services } = useQuery(
    'services',
    () => axios.get(API_ENDPOINTS.SERVICES.BASE).then(res => res.data),
    { enabled: !!organization }
  );

  const createMutation = useMutation(
    (incidentData) => axios.post(API_ENDPOINTS.INCIDENTS.BASE, incidentData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('incidents');
        setShowCreateForm(false);
      }
    }
  );

  const updateMutation = useMutation(
    ({ id, data }) => axios.put(API_ENDPOINTS.INCIDENTS.BY_ID(id), data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('incidents');
        setSelectedIncident(null);
      }
    }
  );

  const addUpdateMutation = useMutation(
    ({ incidentId, updateData }) => 
      axios.post(`http://localhost:8000/api/incidents/${incidentId}/updates`, updateData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('incidents');
      }
    }
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'investigating':
        return 'bg-red-100 text-red-800 border border-red-200';
      case 'identified':
        return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
      case 'monitoring':
        return 'bg-blue-100 text-blue-800 border border-blue-200';
      case 'resolved':
        return 'bg-green-100 text-green-800 border border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const IncidentForm = ({ onSubmit, onCancel }) => {
    const [formData, setFormData] = useState({
      title: '',
      description: '',
      incident_type: 'incident',
      affected_service_ids: []
    });

    const handleSubmit = (e) => {
      e.preventDefault();
      onSubmit(formData);
    };

    return (
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Incident</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Title</label>
            <input
              type="text"
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 transition-colors"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Type</label>
            <select
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              value={formData.incident_type}
              onChange={(e) => setFormData({ ...formData, incident_type: e.target.value })}
            >
              <option value="incident">Incident</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Affected Services</label>
            <div className="mt-2 space-y-2">
              {services?.map((service) => (
                <label key={service.id} className="flex items-center">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    checked={formData.affected_service_ids.includes(service.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFormData({
                          ...formData,
                          affected_service_ids: [...formData.affected_service_ids, service.id]
                        });
                      } else {
                        setFormData({
                          ...formData,
                          affected_service_ids: formData.affected_service_ids.filter(id => id !== service.id)
                        });
                      }
                    }}
                  />
                  <span className="ml-2 text-sm text-gray-700">{service.name}</span>
                </label>
              ))}
            </div>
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
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
            >
              Create Incident
            </button>
          </div>
        </form>
      </div>
    );
  };

  const UpdateForm = ({ incident, onSubmit, onCancel }) => {
    const [formData, setFormData] = useState({
      title: '',
      message: '',
      status: incident.status
    });

    const handleSubmit = (e) => {
      e.preventDefault();
      onSubmit(formData);
    };

    return (
      <div className="bg-white p-6 rounded-lg shadow mt-4">
        <h4 className="text-md font-medium text-gray-900 mb-4">Add Update</h4>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Update Title</label>
            <input
              type="text"
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 transition-colors"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Message</label>
            <textarea
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              rows={3}
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Status</label>
            <select
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="investigating">Investigating</option>
              <option value="identified">Identified</option>
              <option value="monitoring">Monitoring</option>
              <option value="resolved">Resolved</option>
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
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
            >
              Add Update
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
            <h1 className="text-2xl font-bold text-gray-900">Incidents</h1>
            <p className="mt-2 text-sm text-gray-700">
              Manage incidents and maintenance windows
            </p>
          </div>
          <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
            <button
              type="button"
              onClick={() => setShowCreateForm(true)}
              className="inline-flex items-center justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
            >
              Create Incident
            </button>
          </div>
        </div>

        {showCreateForm && (
          <div className="mt-6">
            <IncidentForm
              onSubmit={(data) => createMutation.mutate(data)}
              onCancel={() => setShowCreateForm(false)}
            />
          </div>
        )}

        <div className="mt-8 space-y-6">
          {isLoading ? (
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="animate-pulse space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-4 bg-gray-200 rounded"></div>
                ))}
              </div>
            </div>
          ) : incidents && incidents.length > 0 ? (
            incidents.map((incident) => (
              <div key={incident.id} className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-lg font-medium text-gray-900">
                        {incident.title}
                      </h3>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(incident.status)}`}>
                        {incident.status}
                      </span>
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                        {incident.incident_type}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-gray-600">{incident.description}</p>
                    <p className="mt-2 text-xs text-gray-500">
                      Created: {new Date(incident.created_at).toLocaleString()}
                      {incident.resolved_at && (
                        <span className="ml-4">
                          Resolved: {new Date(incident.resolved_at).toLocaleString()}
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setSelectedIncident(selectedIncident === incident.id ? null : incident.id)}
                      className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                    >
                      {selectedIncident === incident.id ? 'Hide' : 'Add Update'}
                    </button>
                  </div>
                </div>

                {selectedIncident === incident.id && (
                  <UpdateForm
                    incident={incident}
                    onSubmit={(updateData) => 
                      addUpdateMutation.mutate({ 
                        incidentId: incident.id, 
                        updateData 
                      })
                    }
                    onCancel={() => setSelectedIncident(null)}
                  />
                )}
              </div>
            ))
          ) : (
            <div className="bg-white p-6 rounded-lg shadow text-center">
              <p className="text-sm text-gray-500">No incidents found. Create your first incident to get started.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Incidents;
