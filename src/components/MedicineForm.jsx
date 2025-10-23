// src/components/MedicineForm.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import styles from '../styles.module.css'; 
import { checkInteractions } from '../data'; 

const initialFormState = {
    name: '',
    dosage: '',
    frequency: 'Daily',
    nextDose: '',
    stock: '',
    patient: '',
    status: 'Scheduled',
    activeIngredients: '', 
    expiryDate: '', 
};

export default function MedicineForm({ currentMedicine, onSubmit, onClose, existingMedicines }) {
    const [formData, setFormData] = useState(initialFormState);
    const [interactionAlerts, setInteractionAlerts] = useState([]);
    const isEditMode = !!currentMedicine;

    // --- EFFECT: Load data for editing or reset for adding ---
    useEffect(() => {
        if (currentMedicine) {
            // Format nextDose for datetime-local input (YYYY-MM-DDThh:mm)
            const formattedNextDose = new Date(currentMedicine.nextDose).toISOString().slice(0, 16);
            
            setFormData({
                // Ensure ID is carried over in edit mode
                id: currentMedicine.id, 
                name: currentMedicine.name,
                dosage: currentMedicine.dosage,
                frequency: currentMedicine.frequency,
                patient: currentMedicine.patient,
                status: currentMedicine.status,
                
                nextDose: formattedNextDose, 
                stock: String(currentMedicine.stock),
                activeIngredients: (currentMedicine.activeIngredients || []).join(', '),
                expiryDate: currentMedicine.expiryDate, 
            });
        } else {
            // Reset to initial state for Add mode
            setFormData(initialFormState); 
        }
    }, [currentMedicine]);

    // --- EFFECT: Check Interactions ---
    useEffect(() => {
        const payload = { 
            ...formData, 
            activeIngredients: formData.activeIngredients.split(',').map(s => s.trim().toLowerCase()).filter(s => s) 
        };
        const alerts = checkInteractions(payload, existingMedicines);
        setInteractionAlerts(alerts);
    }, [formData, existingMedicines]);


    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const ingredientsArray = formData.activeIngredients
            .split(',')
            .map(s => s.trim())
            .filter(s => s);
        
        // --- CONSTRUCTING THE FINAL PAYLOAD (FIX) ---
        const basePayload = { 
            name: formData.name,
            dosage: formData.dosage,
            frequency: formData.frequency,
            patient: formData.patient,
            
            // Convert to correct types/formats
            stock: Number(formData.stock),
            activeIngredients: ingredientsArray, 
            expiryDate: formData.expiryDate, 
            nextDose: new Date(formData.nextDose).toISOString(), 
            
            // Default status for new items (will be overwritten if editing)
            status: 'Scheduled',
        };
        
        let finalPayload;
        if (isEditMode) {
            // For editing, include the existing ID and status
            finalPayload = { ...basePayload, id: formData.id, status: formData.status };
        } else {
            // For adding, DO NOT include the ID; Dashboard will generate it
            finalPayload = basePayload;
        }

        onSubmit(finalPayload); 
        onClose();
    };

    return (
        <motion.form
            onSubmit={handleSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.3 }}
        >
            <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#f0f0f0', borderBottom: '1px solid #333', paddingBottom: '8px', marginBottom: '8px' }}>
                {isEditMode ? 'Edit Medicine' : 'Add New Medicine'}
            </h3>

            <div>
                <label htmlFor="name" style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#aaa', marginBottom: '4px' }}>Medicine Name</label>
                <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} className={styles.inputField} required />
            </div>
            
            {/* Ingredients & Expiry Date */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                    <label htmlFor="activeIngredients" style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#aaa', marginBottom: '4px' }}>Active Ingredients (Comma Separated)</label>
                    <input type="text" id="activeIngredients" name="activeIngredients" value={formData.activeIngredients} onChange={handleChange} className={styles.inputField} placeholder="e.g., aspirin, ibuprofen" />
                </div>
                <div>
                    <label htmlFor="expiryDate" style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#aaa', marginBottom: '4px' }}>Expiry Date</label>
                    <input type="date" id="expiryDate" name="expiryDate" value={formData.expiryDate} onChange={handleChange} className={styles.inputField} required />
                </div>
            </div>

            {/* Dosage, Frequency, Stock */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                <div>
                    <label htmlFor="dosage" style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#aaa', marginBottom: '4px' }}>Dosage</label>
                    <input type="text" id="dosage" name="dosage" value={formData.dosage} onChange={handleChange} className={styles.inputField} required />
                </div>
                <div>
                    <label htmlFor="frequency" style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#aaa', marginBottom: '4px' }}>Frequency</label>
                    <select id="frequency" name="frequency" value={formData.frequency} onChange={handleChange} className={styles.inputField} required>
                        <option value="Daily">Daily</option>
                        <option value="Twice Daily">Twice Daily</option>
                        <option value="Weekly">Weekly</option>
                        <option value="As Needed">As Needed</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="stock" style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#aaa', marginBottom: '4px' }}>Current Stock</label>
                    <input type="number" id="stock" name="stock" value={formData.stock} onChange={handleChange} className={styles.inputField} required min="0" />
                </div>
            </div>

            {/* Next Dose & Patient */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                    <label htmlFor="nextDose" style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#aaa', marginBottom: '4px' }}>Next Dose Time</label>
                    <input type="datetime-local" id="nextDose" name="nextDose" value={formData.nextDose} onChange={handleChange} className={styles.inputField} required />
                </div>
                <div>
                    <label htmlFor="patient" style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#aaa', marginBottom: '4px' }}>Patient Name</label>
                    <input type="text" id="patient" name="patient" value={formData.patient} onChange={handleChange} className={styles.inputField} required />
                </div>
            </div>
            
            {/* Interaction Alert Display */}
            {interactionAlerts.length > 0 && (
                <div style={{ 
                    border: '1px solid #ef4444', 
                    backgroundColor: 'rgba(239, 68, 68, 0.1)', 
                    padding: '12px', 
                    borderRadius: '8px' 
                }}>
                    <h4 style={{ color: '#ef4444', fontWeight: 'bold', marginBottom: '8px' }}>🚫 Drug Interaction Alerts:</h4>
                    <ul style={{ listStyleType: 'disc', paddingLeft: '20px', fontSize: '14px', color: '#fca5a5' }}>
                        {interactionAlerts.map((alert, index) => (
                            <li key={index}>{alert}</li>
                        ))}
                    </ul>
                </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', paddingTop: '16px', borderTop: '1px solid #333' }}>
                <button type="button" onClick={onClose} style={{ padding: '8px 16px', background: '#555', color: 'white', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>
                    Cancel
                </button>
                <motion.button
                    type="submit"
                    className={styles.primaryButton}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                >
                    {isEditMode ? 'Save Changes' : 'Add Medicine'}
                </motion.button>
            </div>
        </motion.form>
    );
}