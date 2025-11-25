// Shop - Shop interface for buying power-ups between levels
import { CONSTANTS } from '../constants.js';

export class Shop {
    constructor() {
        this.isOpen = false;
        this.shopModal = document.getElementById('shopModal');
        this.shopDotsDisplay = document.getElementById('shopDots');
        this.buyButton = document.getElementById('buyFruit');
        this.closeButton = document.getElementById('closeShop');
        this.onBuyCallback = null;
        this.onCloseCallback = null;

        this.setupEventListeners();
    }

    setupEventListeners() {
        this.buyButton.addEventListener('click', () => {
            if (this.onBuyCallback) {
                this.onBuyCallback();
            }
        });

        this.closeButton.addEventListener('click', () => {
            this.close();
            if (this.onCloseCallback) {
                this.onCloseCallback();
            }
        });
    }

    open(dots, onBuy, onClose) {
        this.isOpen = true;
        this.onBuyCallback = onBuy;
        this.onCloseCallback = onClose;
        
        this.updateDisplay(dots);
        this.shopModal.style.display = 'block';
        document.getElementById('overlay').style.display = 'block';
    }

    close() {
        this.isOpen = false;
        this.shopModal.style.display = 'none';
        document.getElementById('overlay').style.display = 'none';
    }

    updateDisplay(dots) {
        this.shopDotsDisplay.textContent = dots;
        
        // Enable/disable buy button based on available dots
        if (dots >= CONSTANTS.POWER_FRUIT_COST) {
            this.buyButton.disabled = false;
        } else {
            this.buyButton.disabled = true;
        }
    }
}
