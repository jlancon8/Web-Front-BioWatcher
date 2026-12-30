import L from "leaflet";

export const types = ['temperature', 'humidity', 'pressure', 'co2']
export const units = {temperature: '°C', humidity: '%', pressure: 'hPa', co2: 'ppm'}

export const ownerIcon = L.divIcon({
    className: '',
    html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" width="28" height="28" fill="#2e7d32" style="background:#fff;border-radius:50%">
           <path d="M463 448.2C440.9 409.8 399.4 384 352 384L288 384C240.6 384 199.1 409.8 177 448.2C212.2 487.4 263.2 512 320 512C376.8 512 427.8 487.3 463 448.2zM64 320C64 178.6 178.6 64 320 64C461.4 64 576 178.6 576 320C576 461.4 461.4 576 320 576C178.6 576 64 461.4 64 320zM320 336C359.8 336 392 303.8 392 264C392 224.2 359.8 192 320 192C280.2 192 248 224.2 248 264C248 303.8 280.2 336 320 336z"/>
         </svg>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14]
});

export const ALERT_STATUS = {
    nouvelle: {label: 'Nouvelle', class: 'bg-red-50 text-red-700 ring-red-200'},
    en_cours: {label: 'Prise en charge', class: 'bg-amber-50 text-amber-800 ring-amber-200'},
    confirmee: {label: 'Confirmée', class: 'bg-orange-50 text-orange-800 ring-orange-200'},
    traitee: {label: 'Traitée', class: 'bg-blue-50 text-blue-700 ring-blue-200'},
    infirmee: {label: 'Infirmée', class: 'bg-slate-100 text-slate-600 ring-slate-200'},
    cloturee: {label: 'Clôturée', class: 'bg-green-50 text-green-700 ring-green-200'}
}

export const LEVELS = {
    1: ['Faible', 'text-green-700'],
    2: ['Modéré', 'text-yellow-700'],
    3: ['Assez élevé', 'text-orange-600'],
    4: ['Élevé', 'text-red-600'],
    5: ['Très élevé', 'text-red-800']
}

export const ALERTS_ACTIONS = {
        nouvelle: [
            { value: 'en_cours', label: 'Prendre en charge' },
            { value: 'infirmee', label: 'Infirmer' },
            { value: 'confirmee', label: 'Confirmer' }
        ],
        en_cours: [
            { value: 'confirmee', label: 'Confirmer' },
            { value: 'infirmee', label: 'Infirmer' }
        ],
        confirmee: [
            { value: 'traitee', label: 'Marquer comme traitée' }
        ],
        infirmee: [],
        traitee: []
}