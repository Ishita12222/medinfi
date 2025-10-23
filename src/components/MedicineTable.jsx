// src/components/MedicineTable.jsx
import React from 'react';
import { PlusCircle, AlertTriangle, Clock, TrendingDown, CalendarOff, Radiation } from 'lucide-react';
import { motion } from 'framer-motion';
import { getAlertStatus, formatDoseTime, formatExpiryDate } from '../data';
import styles from '../styles.module.css'; 

// Component for Status Tag
const StatusTag = ({ alertType }) => {
    let tagClass = styles.statusOk;
    let icon = null;
    let statusText = 'OK';

    switch (alertType) {
        case 'EXPIRED':
            tagClass = styles.statusCritical;
            icon = <Radiation style={{ width: '12px', height: '12px' }} />;
            statusText = 'EXPIRED';
            break;
        case 'LATE_DOSE':
            tagClass = styles.statusLate;
            icon = <Clock style={{ width: '12px', height: '12px' }} />;
            statusText = 'DOSE LATE';
            break;
        case 'CRITICAL_STOCK':
            tagClass = styles.statusCritical;
            icon = <TrendingDown style={{ width: '12px', height: '12px' }} />;
            statusText = 'LOW STOCK';
            break;
        case 'IMMINENT_EXPIRY':
            tagClass = styles.statusLate;
            icon = <CalendarOff style={{ width: '12px', height: '12px' }} />;
            statusText = 'EXPIRY NEAR';
            break;
        case 'IMMINENT_DOSE':
            tagClass = styles.statusImminent;
            icon = <AlertTriangle style={{ width: '12px', height: '12px' }} />;
            statusText = 'DOSE DUE';
            break;
        default:
            tagClass = styles.statusOk;
            icon = null;
            statusText = 'SCHEDULED';
    }

    return (
        <span className={`${styles.statusTag} ${tagClass}`}>
            {icon}
            {statusText}
        </span>
    );
};

export default function MedicineTable({ medicines, searchQuery, onOpenModal, onEditMedicine }) {
    const filteredMedicines = medicines.filter(
        (med) =>
            med.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            med.patient.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 },
    };

    return (
        <motion.div
            className={styles.tableWrapper}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#f0f0f0' }}>Medicine Inventory</h2>
                <motion.button
                    onClick={() => onOpenModal(null)} 
                    className={styles.primaryButton}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                >
                    <PlusCircle style={{ width: '20px', height: '20px' }} />
                    <span>Add New Medicine</span>
                </motion.button>
            </div>

            <div style={{ overflowX: 'auto' }}>
                <table className={styles.table}>
                    <thead className={styles.tableHead}>
                        <tr>
                            {['Name', 'Patient', 'Dose/Freq', 'Next Dose', 'Expiry', 'Stock', 'Status', 'Actions'].map((header) => (
                                <th key={header}>{header}</th>
                            ))}
                        </tr>
                    </thead>
                    <motion.tbody
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                    >
                        {filteredMedicines.length > 0 ? (
                            filteredMedicines.map((med) => {
                                const alertType = getAlertStatus(med);
                                const isExpired = alertType === 'EXPIRED';
                                const expiryColor = isExpired ? '#ef4444' : (alertType === 'IMMINENT_EXPIRY' ? '#f59e0b' : '#f0f0f0');

                                return (
                                    <motion.tr
                                        key={med.id}
                                        className={styles.tableRow}
                                        variants={itemVariants}
                                        onClick={() => onEditMedicine(med)}
                                    >
                                        <td className={styles.tableCell} style={{ fontWeight: '600' }}>{med.name}</td>
                                        <td className={styles.tableCellSmall}>{med.patient}</td>
                                        <td className={styles.tableCellSmall}>{med.dosage} ({med.frequency})</td>
                                        <td className={styles.tableCellSmall}>{formatDoseTime(med.nextDose)}</td>
                                        <td className={styles.tableCellSmall} style={{ color: expiryColor, fontWeight: isExpired ? '700' : 'normal' }}>
                                            {formatExpiryDate(med.expiryDate)}
                                        </td>
                                        <td className={styles.tableCellSmall} style={{ color: med.stock <= 10 ? '#ef4444' : '#10b981', fontWeight: '600' }}>
                                            {med.stock}
                                        </td>
                                        <td className={styles.tableCell}>
                                            <StatusTag alertType={alertType} />
                                        </td>
                                        <td className={styles.tableCellSmall}>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onEditMedicine(med);
                                                }}
                                                style={{ color: '#5b21b6', textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer' }}
                                            >
                                                Edit
                                            </button>
                                        </td>
                                    </motion.tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan="8" style={{ padding: '48px', textAlign: 'center', color: '#888' }}>
                                    No medicines found matching "{searchQuery}".
                                </td>
                            </tr>
                        )}
                    </motion.tbody>
                </table>
            </div>
        </motion.div>
    );
}