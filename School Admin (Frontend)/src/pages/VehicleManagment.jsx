import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from '../components/common/Sidebar';
import Header from '../components/common/Header';
import VehicleStatCards from '../components/pagecomponents/VehicleManagement/VehicleStatCards';
import VehiclesTableSection from '../components/pagecomponents/VehicleManagement/VehiclesTableSection';
import VehicleManagementFooter from '../components/pagecomponents/VehicleManagement/VehicleManagementFooter';
import AddVehicleModal from '../components/pagecomponents/VehicleManagement/AddVehicleModal';
import VehicleDetailsModal from '../components/pagecomponents/VehicleManagement/VehicleDetailsModal';
import { getVehicles, addVehicle, updateVehicle, deleteVehicle } from '../services/vehiclesService';
import { getDrivers } from '../services/driversService';
import { getRoutes } from '../services/routesService';

const VehicleManagment = ({
  onLogout,
  onNavigate,
  currentPage = 'Vehicles',
}) => {
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [_error, setError] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  const fetchVehiclesList = useCallback(async (force = false) => {
    try {
      setLoading(true);
      setError(null);
      const [vehiclesData, driversData, routesData] = await Promise.all([
        getVehicles(force),
        getDrivers(force).catch((err) => {
          console.warn('Could not fetch drivers:', err);
          return [];
        }),
        getRoutes(force).catch((err) => {
          console.warn('Could not fetch routes:', err);
          return [];
        }),
      ]);
      setVehicles(vehiclesData);
      setDrivers(driversData);
      setRoutes(routesData);
    } catch (err) {
      console.error('Error fetching vehicles:', err);
      setError(err.message || 'Failed to fetch vehicles from database');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVehiclesList();
  }, [fetchVehiclesList]);

  const handleAddVehicle = async (newVehicle) => {
    setIsAddModalOpen(false);
    setLoading(true);
    try {
      await addVehicle(newVehicle);
      await fetchVehiclesList();
    } catch (err) {
      console.error('Failed to create vehicle:', err);
      alert('Failed to save vehicle to database: ' + (err.message || 'Unknown error'));
      await fetchVehiclesList();
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateVehicle = async (updatedVehicle) => {
    setEditingVehicle(null);
    setLoading(true);
    try {
      if (updatedVehicle.id) {
        await updateVehicle(updatedVehicle.id, updatedVehicle);
        await fetchVehiclesList();
      }
    } catch (err) {
      console.error('Failed to update vehicle:', err);
      alert('Failed to update vehicle in database: ' + (err.message || 'Unknown error'));
      await fetchVehiclesList();
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteVehicle = async (vehicleId) => {
    if (!window.confirm('Are you sure you want to delete this vehicle? This action cannot be undone.')) {
      return;
    }
    setLoading(true);
    // Optimistic removal for instant UI feedback
    setVehicles((prev) => prev.filter((v) => v.id !== vehicleId));

    try {
      await deleteVehicle(vehicleId);
      await fetchVehiclesList();
    } catch (err) {
      console.error('Failed to delete vehicle:', err);
      alert('Failed to delete vehicle from database: ' + (err.message || 'Unknown error'));
      await fetchVehiclesList();
    } finally {
      setLoading(false);
    }
  };

  const handleViewVehicle = (vehicle) => {
    setSelectedVehicle(vehicle);
    setIsDetailsModalOpen(true);
  };

  const handleEditVehicle = (vehicle) => {
    setEditingVehicle(vehicle);
  };

  // Compute metrics dynamically
  const totalVehicles = vehicles.length;
  const runningVehicles = vehicles.filter(
    (v) => v.status === 'Running' || v.status === 'On Route'
  ).length;
  const idleVehicles = vehicles.filter(
    (v) => v.status === 'Idle' || v.status === 'Standby'
  ).length;
  const maintenanceVehicles = vehicles.filter(
    (v) => v.status === 'Maintenance'
  ).length;

  return (
    <div className="h-screen flex bg-[#F8FAFC] text-slate-800 antialiased overflow-hidden font-sans">
      <Sidebar
        onLogout={onLogout}
        currentPage={currentPage}
        onNavigate={onNavigate}
      />

      <div className="flex-1 flex flex-col min-w-0 bg-[#F8FAFC] overflow-y-auto h-screen">
        <Header onNavigate={onNavigate} />

        <main className="flex-1 p-8 space-y-6 max-w-[1440px] w-full mx-auto" data-purpose="dashboard-main-area">
          <VehicleStatCards
            totalVehicles={totalVehicles}
            runningVehicles={runningVehicles}
            idleVehicles={idleVehicles}
            maintenanceVehicles={maintenanceVehicles}
          />

          <VehiclesTableSection
            vehiclesList={vehicles}
            isLoading={loading}
            onAddVehicleClick={() => setIsAddModalOpen(true)}
            onViewVehicle={handleViewVehicle}
            onEditVehicle={handleEditVehicle}
            onDeleteVehicle={handleDeleteVehicle}
          />

          <div className="h-4"></div>
        </main>

        <VehicleManagementFooter />
      </div>

      {/* Add Vehicle Modal */}
      <AddVehicleModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddVehicle={handleAddVehicle}
        drivers={drivers}
        routes={routes}
      />

      {/* Edit Vehicle Modal (Uses the exact same modal as adding) */}
      <AddVehicleModal
        isOpen={Boolean(editingVehicle)}
        onClose={() => setEditingVehicle(null)}
        vehicle={editingVehicle}
        onUpdateVehicle={handleUpdateVehicle}
        drivers={drivers}
        routes={routes}
      />

      {/* Vehicle Details Modal (View mode) */}
      <VehicleDetailsModal
        vehicle={selectedVehicle}
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        onEdit={(vehicle) => {
          setIsDetailsModalOpen(false);
          setEditingVehicle(vehicle);
        }}
        drivers={drivers}
        routes={routes}
      />
    </div>
  );
};

export default VehicleManagment;
