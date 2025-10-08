// ====================================================
// SISTEMA PREDIZIONE VENDITE - JAVASCRIPT UNIFICATO  
// ====================================================

// Configurazione e costanti
const CONFIG = {
    API_BASE_URL: '/api',
    MODEL_COEFFICIENTS: {
        tv: 0.045,
        radio: 0.19,
        newspaper: 0.003,
        intercept: 3.0
    },
    ANIMATION_DURATION: 300,
    MAX_BUDGET_VALUE: 1000000,
    MIN_BUDGET_VALUE: 0
};

// Classe principale per la gestione dell'applicazione
class SalesPredictionApp {
    constructor() {
        this.isLoading = false;
        this.currentPrediction = null;
        this.initializeApp();
    }

    // Inizializza l'applicazione
    initializeApp() {
        document.addEventListener('DOMContentLoaded', () => {
            this.initializeDOMElements();
            this.setupEventListeners();
            this.setupFormValidation();
            console.log('🚀 Sales Prediction App inizializzata');
        });
    }

    // Inizializza tutti gli elementi DOM
    initializeDOMElements() {
        // Form elements
        this.form = document.getElementById('predictionForm');
        this.tvBudgetInput = document.getElementById('tvBudget');
        this.radioBudgetInput = document.getElementById('radioBudget');
        this.newspaperBudgetInput = document.getElementById('newspaperBudget');
        this.predictBtn = document.getElementById('predictBtn');
        this.resetBtn = document.getElementById('resetBtn');

        // Result elements
        this.resultsSection = document.getElementById('resultsSection');
        this.predictionResult = document.getElementById('predictionResult');
        this.tvInputDisplay = document.getElementById('tvInput');
        this.radioInputDisplay = document.getElementById('radioInput');
        this.newspaperInputDisplay = document.getElementById('newspaperInput');

        // UI elements
        this.loadingSpinner = document.getElementById('loadingSpinner');
        this.errorModal = document.getElementById('errorModal');
        this.errorMessage = document.getElementById('errorMessage');

        // Example buttons
        this.exampleButtons = document.querySelectorAll('.example-btn');

        // Verifica che tutti gli elementi esistano
        this.validateDOMElements();
    }

    // Verifica la presenza degli elementi DOM essenziali
    validateDOMElements() {
        const requiredElements = [
            'form', 'tvBudgetInput', 'radioBudgetInput', 'newspaperBudgetInput',
            'predictBtn', 'resetBtn', 'resultsSection', 'predictionResult'
        ];

        const missingElements = requiredElements.filter(element => !this[element]);

        if (missingElements.length > 0) {
            console.error('❌ Elementi DOM mancanti:', missingElements);
            this.showError('Errore di inizializzazione: elementi mancanti nell\'interfaccia');
            return false;
        }

        console.log('✅ Tutti gli elementi DOM sono stati trovati');
        return true;
    }

    // Configura tutti gli event listeners
    setupEventListeners() {
        if (!this.form) return;

        // Form submission
        this.form.addEventListener('submit', (e) => this.handleFormSubmission(e));

        // Reset button
        if (this.resetBtn) {
            this.resetBtn.addEventListener('click', () => this.resetForm());
        }

        // Example buttons
        this.exampleButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.loadExample(e));
        });

        // Input validation in tempo reale
        [this.tvBudgetInput, this.radioBudgetInput, this.newspaperBudgetInput].forEach(input => {
            if (input) {
                input.addEventListener('input', (e) => this.validateInput(e));
                input.addEventListener('blur', (e) => this.validateInput(e));
            }
        });

        // Modal management
        if (this.errorModal) {
            this.errorModal.addEventListener('click', (e) => {
                if (e.target === this.errorModal) {
                    this.closeErrorModal();
                }
            });
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
    }

    // Configura la validazione del form
    setupFormValidation() {
        if (!this.form) return;

        // HTML5 validation personalizzata
        [this.tvBudgetInput, this.radioBudgetInput, this.newspaperBudgetInput].forEach(input => {
            if (input) {
                input.addEventListener('invalid', (e) => {
                    e.preventDefault();
                    this.showValidationError(input, 'Inserisci un valore numerico valido maggiore di 0');
                });
            }
        });
    }

    // Gestisce l'invio del form
    async handleFormSubmission(event) {
        event.preventDefault();

        if (this.isLoading) return;

        try {
            // Valida i dati di input
            const inputData = this.getFormData();
            if (!this.validateFormData(inputData)) return;

            // Avvia lo stato di caricamento
            this.setLoadingState(true);

            // Effettua la predizione (locale o via API)
            const prediction = await this.makePrediction(inputData);

            // Mostra i risultati
            this.showResults(prediction, inputData);

            console.log('✅ Predizione completata:', { input: inputData, result: prediction });

        } catch (error) {
            console.error('❌ Errore nella predizione:', error);
            this.showError('Errore nel calcolo della predizione. Riprova.');
        } finally {
            this.setLoadingState(false);
        }
    }

    // Estrae i dati dal form
    getFormData() {
        return {
            tv_budget: parseFloat(this.tvBudgetInput.value) || 0,
            radio_budget: parseFloat(this.radioBudgetInput.value) || 0,
            newspaper_budget: parseFloat(this.newspaperBudgetInput.value) || 0
        };
    }

    // Valida i dati del form
    validateFormData(data) {
        const errors = [];

        // Controlla che almeno un budget sia maggiore di 0
        if (data.tv_budget === 0 && data.radio_budget === 0 && data.newspaper_budget === 0) {
            errors.push('Inserisci almeno un budget maggiore di 0');
        }

        // Controlla i valori massimi
        Object.entries(data).forEach(([key, value]) => {
            if (value > CONFIG.MAX_BUDGET_VALUE) {
                errors.push(`Il valore per ${key.replace('_', ' ')} è troppo elevato`);
            }
            if (value < 0) {
                errors.push(`Il valore per ${key.replace('_', ' ')} non può essere negativo`);
            }
        });

        if (errors.length > 0) {
            this.showError(errors.join('\n'));
            return false;
        }

        return true;
    }

    // Effettua la predizione (calcolo locale simulando il modello)
    async makePrediction(data) {
        // Simula una chiamata asincrona per il realismo
        await this.sleep(500);

        // Calcolo locale basato sui coefficienti del modello Random Forest
        const prediction = 
            (data.tv_budget * CONFIG.MODEL_COEFFICIENTS.tv) +
            (data.radio_budget * CONFIG.MODEL_COEFFICIENTS.radio) +
            (data.newspaper_budget * CONFIG.MODEL_COEFFICIENTS.newspaper) +
            CONFIG.MODEL_COEFFICIENTS.intercept;

        // Assicura che la predizione sia positiva
        return Math.max(0, prediction);
    }

    // Effettua una chiamata API (opzionale)
    async makePredictionAPI(data) {
        try {
            const response = await fetch(`${CONFIG.API_BASE_URL}/predict`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            return result.prediction;
        } catch (error) {
            console.warn('⚠️ API non disponibile, utilizzo calcolo locale:', error);
            return this.makePrediction(data);
        }
    }

    // Mostra i risultati della predizione
    showResults(prediction, inputData) {
        if (!this.resultsSection || !this.predictionResult) return;

        // Aggiorna i valori nella sezione risultati
        this.predictionResult.textContent = prediction.toFixed(2);

        if (this.tvInputDisplay) this.tvInputDisplay.textContent = inputData.tv_budget.toFixed(0);
        if (this.radioInputDisplay) this.radioInputDisplay.textContent = inputData.radio_budget.toFixed(0);
        if (this.newspaperInputDisplay) this.newspaperInputDisplay.textContent = inputData.newspaper_budget.toFixed(0);

        // Mostra la sezione con animazione
        this.resultsSection.style.display = 'block';
        this.resultsSection.classList.add('show');

        // Scroll verso i risultati
        setTimeout(() => {
            this.resultsSection.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'center' 
            });
        }, CONFIG.ANIMATION_DURATION);

        // Salva la predizione corrente
        this.currentPrediction = { prediction, inputData };
    }

    // Carica un esempio predefinito
    loadExample(event) {
        const btn = event.currentTarget;
        const tvValue = btn.dataset.tv;
        const radioValue = btn.dataset.radio;
        const newspaperValue = btn.dataset.newspaper;

        if (tvValue && radioValue && newspaperValue) {
            this.tvBudgetInput.value = tvValue;
            this.radioBudgetInput.value = radioValue;
            this.newspaperBudgetInput.value = newspaperValue;

            // Feedback visivo
            btn.style.transform = 'scale(0.95)';
            setTimeout(() => {
                btn.style.transform = 'scale(1)';
            }, 150);

            console.log('📝 Esempio caricato:', { tv: tvValue, radio: radioValue, newspaper: newspaperValue });
        }
    }

    // Reset del form
    resetForm() {
        if (!this.form) return;

        // Reset dei campi
        this.form.reset();

        // Nascondi i risultati
        if (this.resultsSection) {
            this.resultsSection.style.display = 'none';
            this.resultsSection.classList.remove('show');
        }

        // Rimuovi stati di errore
        [this.tvBudgetInput, this.radioBudgetInput, this.newspaperBudgetInput].forEach(input => {
            if (input) {
                input.classList.remove('error');
            }
        });

        // Reset predizione corrente
        this.currentPrediction = null;

        console.log('🔄 Form resettato');
    }

    // Validazione input singolo
    validateInput(event) {
        const input = event.target;
        const value = parseFloat(input.value);

        // Rimuovi classe di errore
        input.classList.remove('error');

        // Validazione valore
        if (input.value !== '' && (isNaN(value) || value < 0)) {
            input.classList.add('error');
            return false;
        }

        return true;
    }

    // Mostra errore di validazione
    showValidationError(input, message) {
        input.classList.add('error');
        this.showError(message);
    }

    // Gestisce lo stato di caricamento
    setLoadingState(loading) {
        this.isLoading = loading;

        if (!this.predictBtn) return;

        if (loading) {
            this.predictBtn.disabled = true;
            this.predictBtn.classList.add('loading');
            if (this.loadingSpinner) this.loadingSpinner.style.display = 'block';
        } else {
            this.predictBtn.disabled = false;
            this.predictBtn.classList.remove('loading');
            if (this.loadingSpinner) this.loadingSpinner.style.display = 'none';
        }
    }

    // Mostra modal di errore
    showError(message) {
        if (!this.errorModal || !this.errorMessage) {
            console.error('❌', message);
            alert(message); // Fallback
            return;
        }

        this.errorMessage.textContent = message;
        this.errorModal.style.display = 'flex';

        // Auto-close dopo 5 secondi
        setTimeout(() => {
            this.closeErrorModal();
        }, 5000);
    }

    // Chiudi modal di errore
    closeErrorModal() {
        if (this.errorModal) {
            this.errorModal.style.display = 'none';
        }
    }

    // Gestione shortcuts da tastiera
    handleKeyboardShortcuts(event) {
        // Ctrl/Cmd + Enter per predire
        if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
            event.preventDefault();
            if (!this.isLoading) {
                this.handleFormSubmission(new Event('submit'));
            }
        }

        // Escape per chiudere modal
        if (event.key === 'Escape') {
            this.closeErrorModal();
        }

        // Ctrl/Cmd + R per reset
        if ((event.ctrlKey || event.metaKey) && event.key === 'r') {
            event.preventDefault();
            this.resetForm();
        }
    }

    // Utility: Sleep function
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Funzioni globali per compatibilità con gli event handlers inline
function closeErrorModal() {
    if (window.salesApp) {
        window.salesApp.closeErrorModal();
    }
}

// Inizializza l'applicazione
window.salesApp = new SalesPredictionApp();

// Debug utilities (solo in development)
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    window.debugSales = {
        getFormData: () => window.salesApp?.getFormData(),
        getCurrentPrediction: () => window.salesApp?.currentPrediction,
        testPrediction: (tv, radio, newspaper) => {
            if (window.salesApp) {
                const data = { tv_budget: tv, radio_budget: radio, newspaper_budget: newspaper };
                return window.salesApp.makePrediction(data);
            }
        },
        resetApp: () => window.salesApp?.resetForm()
    };

    console.log('🔧 Debug utilities disponibili in window.debugSales');
}

console.log('📊 Sales Prediction JavaScript caricato con successo');