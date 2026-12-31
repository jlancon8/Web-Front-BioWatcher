const ROLES = [
    { label: 'Administrateur', value: 'admin' },
    { label: 'Gestionnaire du milieu naturel', value: 'gestionnaire' },
    { label: 'Garde forestier', value: 'garde' },
    { label: 'Services de secours', value: 'sdis' },
]

const formatDate = (date) => {
    return new Date(date).toLocaleString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    })
}

const formatType = (value, type) => { // measures types
    const units = {
        temperature: '°C',
        humidity: '%',
        co2: 'ppm',
        pressure: 'hPa',
    }

    if (type === null) {
        return `${Number(value).toFixed(2)}`
    }

    return `${Number(value).toFixed(2)} ${units[type] ?? ''}`
}

const formatAlertType = (type) => {
    const types = {
        risque_feu: 'Risque de feu',
        detection: 'Détection',
        depart_feu: 'Départ de feu',
        braconnage: 'Braconnage',
        preventive: 'Préventive',
        reseau: 'Réseau',
        tir: 'Tir détecté',
        coupe_suspecte: 'Coupe suspecte',
        vehicule_interdit: 'Véhicule détecté',
        presence_humaine: 'Présence humaine'
    }

    return types[type] ?? type
}

const formatDetectionType = (type) => {
    const types = {
        fumee: 'Fumée',
        tir: 'Coup de feu',
        tronconneuse: 'Tronçonneuse',
        vehicule: 'Moteur de véhicule',
        humain: 'Personne',
        espece: 'Animal',
        chant: 'Chant'
    }

    return types[type] ?? type
}

const formatRole = (roles) => {
    if (!roles || roles.length === 0) {
        return 'Aucun rôle'
    }

    return roles.map(role => {
        const found = ROLES.find(r => r.value === role)
        return found ? found.label : role
    }).join(', ')
}

const DAY = 24 * 60 * 60 * 1000

export {
    formatDate,
    formatType,
    formatRole,
    formatAlertType,
    formatDetectionType,
    DAY,
    ROLES
}