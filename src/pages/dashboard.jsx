// src/pages/Dashboard.jsx
import React, { useState, useMemo } from 'react';
import { LogOut, Search, Bell, User, LayoutDashboard, Pill, PlusCircle, AlertTriangle, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import MedicineTable from '../components/MedicineTable';
import MedicineForm from '../components/MedicineForm';
import AlertModal from '../components/AlertModal';
import { dummyMedicines, getAlertStatus } from '../data';
import styles from '../styles.module.css'; 

// Dashboard Cards (The colorful status indicators)
const DashboardCard = ({ icon: Icon, title, value, color, delay }) => {
    let cardClass = styles.card;
    let iconColor = '#a78bfa'; // Default indigo

    if (color === 'red') {
        cardClass += ` ${styles.cardRed}`;
        iconColor = '#f87171';
    } else if (color === 'yellow') {
        cardClass += ` ${styles.cardYellow}`;
        iconColor = '#facc15';
    } else if (color === 'blue') {
        cardClass += ` ${styles.cardBlue}`;
        iconColor = '#60a5fa';
    }

    return (
        <motion.div
            className={cardClass}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.4 }}
        >
            <div className={styles.cardHeader}>
                <Icon style={{ width: '32px', height: '32px', color: iconColor }} />
                <span className={styles.cardValue}>{value}</span>
            </div>
            <p className={styles.cardTitle}>{title}</p>
        </motion.div>
    );
};

export default function Dashboard({ userRole, onLogout }) {
    // FIX: Using Date.now() as default ID ensures unique IDs start higher than dummy data
    const [medicines, setMedicines] = useState(dummyMedicines);
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentMedicine, setCurrentMedicine] = useState(null);

    // --- Stats Calculation ---
    const stats = useMemo(() => {
        const criticalCount = medicines.filter(med => getAlertStatus(med) === 'CRITICAL_STOCK').length;
        const lateCount = medicines.filter(med => getAlertStatus(med) === 'LATE_DOSE').length;
        const expiredCount = medicines.filter(med => getAlertStatus(med) === 'EXPIRED').length;
        const totalCount = medicines.length;

        return { criticalCount, lateCount, expiredCount, totalCount };
    }, [medicines]);

    // --- Modal Handlers ---
    const handleOpenModal = (med = null) => {
        setCurrentMedicine(med);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCurrentMedicine(null);
    };

    // --- CRUD Handlers (FIXED LOGIC) ---
    const handleAddOrUpdate = (newMed) => {
        if (newMed.id) {
            // Update existing medicine
            setMedicines(prev => prev.map(m => m.id === newMed.id ? newMed : m));
        } else {
            // Add new medicine - ID MUST BE GENERATED HERE
            const id = Date.now();
            setMedicines(prev => [{ ...newMed, id, status: 'Scheduled' }, ...prev]);
        }
    };


    return (
        <div className={styles.app}>
            {/* --- Sidebar (UI intact) --- */}
            <motion.div 
                className={styles.sidebar}
                initial={{ x: -250 }}
                animate={{ x: 0 }}
                transition={{ type: 'tween', duration: 0.3 }}
            >
                <div style={{ fontSize: '24px', fontWeight: '800', color: '#5b21b6', borderBottom: '1px solid #333', paddingBottom: '16px', marginBottom: '32px' }}>
                    MediAlert+
                </div>
                <nav style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '8px', backgroundColor: '#5b21b6', color: 'white', fontWeight: '600' }}>
                        <LayoutDashboard style={{ width: '20px', height: '20px' }} />
                        <span>Dashboard</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '8px', color: '#aaa', cursor: 'pointer', transition: 'background-color 0.2s' }} className="hover:bg-gray-700">
                        <Pill style={{ width: '20px', height: '20px' }} />
                        <span>Inventory</span>
                    </div>
                </nav>
                <div style={{ paddingTop: '16px', borderTop: '1px solid #333' }}>
                    <motion.button
                        onClick={onLogout}
                        style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', width: '100%', borderRadius: '8px', color: '#f87171', background: 'none', border: 'none', cursor: 'pointer', transition: 'background-color 0.2s' }}
                        whileHover={{ scale: 1.02, backgroundColor: '#333' }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <LogOut style={{ width: '20px', height: '20px' }} />
                        <span>Logout</span>
                    </motion.button>
                </div>
            </motion.div>

            {/* --- Main Content (UI intact) --- */}
            <main className={styles.mainContent}>
                <header className={styles.header}>
                    <h1 style={{ fontSize: '32px', fontWeight: '300', color: '#f0f0f0' }}>
                        Welcome back, <span style={{ fontWeight: '700', color: '#5b21b6' }}>{userRole}</span>
                    </h1>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <button style={{ padding: '8px', borderRadius: '9999px', backgroundColor: '#242424', color: '#aaa', border: 'none', cursor: 'pointer', transition: 'background-color 0.2s' }}>
                            <Bell style={{ width: '20px', height: '20px' }} />
                        </button>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#aaa' }}>
                            <User style={{ width: '24px', height: '24px', color: '#5b21b6' }} />
                            <span>{userRole}</span>
                        </div>
                    </div>
                </header>

                {/* Status Cards */}
                <div className={styles.cardContainer}>
                    <DashboardCard icon={Pill} title="Total Medicines" value={stats.totalCount} color="indigo" delay={0.2} />
                    <DashboardCard icon={AlertTriangle} title="Critical Stock" value={stats.criticalCount} color="red" delay={0.3} />
                    <DashboardCard icon={Clock} title="Delayed Doses" value={stats.lateCount} color="yellow" delay={0.4} />
                    <DashboardCard icon={PlusCircle} title="Expired/Expiring" value={stats.expiredCount} color="blue" delay={0.5} />
                </div>

                {/* Search Bar */}
                <motion.div 
                    style={{ marginBottom: '32px', padding: '16px', backgroundColor: '#242424', borderRadius: '12px', boxShadow: '0 4px 8px rgba(0, 0, 0, 0.3)', display: 'flex', alignItems: 'center', gap: '12px' }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.3 }}
                >
                    <Search style={{ width: '20px', height: '20px', color: '#888' }} />
                    <input
                        type="text"
                        placeholder="Search by Medicine Name or Patient..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={styles.inputField}
                        style={{ background: 'transparent', border: 'none', padding: '0' }}
                    />
                </motion.div>

                {/* Medicine Table */}
                <MedicineTable
                    medicines={medicines}
                    searchQuery={searchQuery}
                    onOpenModal={() => handleOpenModal(null)} 
                    onEditMedicine={(med) => handleOpenModal(med)} 
                />

                {/* Alert/Form Modal */}
                <AlertModal 
                    isOpen={isModalOpen} 
                    onClose={handleCloseModal}
                >
                    <MedicineForm
                        currentMedicine={currentMedicine}
                        onSubmit={handleAddOrUpdate}
                        onClose={handleCloseModal}
                        existingMedicines={medicines} 
                    />
                </AlertModal>
            </main>
        </div>
    );
}