document.addEventListener('DOMContentLoaded', () => {
    const tg = window.Telegram.WebApp;
    tg.expand();

    const screens = {
        welcome: document.getElementById('welcome-screen'),
        networks: document.getElementById('network-screen'),
        bundles: document.getElementById('bundle-screen'),
        order: document.getElementById('order-screen'),
        payment: document.getElementById('payment-screen'),
        confirmation: document.getElementById('confirmation-screen'),
    };

    const networkList = document.getElementById('network-list');
    const bundleList = document.getElementById('bundle-list');
    const orderForm = document.getElementById('order-form');
    const selectedBundleIdInput = document.getElementById('selected-bundle-id');
    const selectedNetworkInput = document.getElementById('selected-network');
    const backToNetworksBtn = document.getElementById('back-to-networks');
    const paymentTitle = document.getElementById('payment-title');
    const paymentDetailsContainer = document.getElementById('payment-details');
    const paymentNote = document.getElementById('payment-note');
    const confirmPaymentBtn = document.getElementById('confirm-payment-btn');
    const continueShoppingBtn = document.getElementById('continue-shopping');

    let currentOrderData = {};

    // --- MOCK BACKEND URL (replace with your Replit URL) ---
    const BACKEND_URL = 'https://f825cf52-3749-450b-9e97-992197c53850-00-bx2t11c4s6f.worf.replit.dev';

    // --- App Navigation ---
    function showScreen(screenName) {
        Object.values(screens).forEach(screen => screen.style.display = 'none');
        screens[screenName].style.display = 'flex';
    }

    // --- App Flow ---

    // 1. Welcome Screen
    setTimeout(() => {
        showScreen('networks');
    }, 2000);

    // 2. Select a Network
    networkList.addEventListener('click', (event) => {
        const networkCard = event.target.closest('.network-card');
        if (networkCard) {
            const network = networkCard.getAttribute('data-network');
            selectedNetworkInput.value = network;
            showScreen('bundles');
            loadBundles(network);
        }
    });

    // 3. Go Back to Networks
    backToNetworksBtn.addEventListener('click', () => {
        showScreen('networks');
    });

    // 4. Load Bundles for a Network
    async function loadBundles(network) {
        try {
            // In a real app, you would fetch from the backend:
            // const response = await fetch(`${BACKEND_URL}/bundles?network=${network}`);
            // const bundles = await response.json();

            // For now, using sample data based on network:
            const allBundles = {
                "MTN": [
                    { "id": 101, "name": "MTN Pulse", "desc": "2.5GB for 2 days", "price": "$2" },
                    { "id": 102, "name": "MTN Social", "desc": "5GB for 7 days (Social)", "price": "$5" }
                ],
                "TELECEL": [
                    { "id": 201, "name": "Telecel Red", "desc": "10GB for 30 days", "price": "$10" },
                    { "id": 202, "name": "Telecel Data", "desc": "50GB for 30 days", "price": "$30" }
                ],
                "AIRTELTIGO": [
                    { "id": 301, "name": "AirtelTigo Fuse", "desc": "3GB for 3 days", "price": "$3" },
                    { "id": 302, "name": "AirtelTigo Big Time", "desc": "15GB for 15 days", "price": "$12" }
                ]
            };
            const bundles = allBundles[network] || [];

            bundleList.innerHTML = ''; // Clear existing bundles
            if (bundles.length === 0) {
                bundleList.innerHTML = `<p>No bundles found for ${network}.</p>`;
                return;
            }

            bundles.forEach(bundle => {
                const card = document.createElement('div');
                card.className = 'bundle-card';
                card.innerHTML = `
                    <h3>${bundle.name}</h3>
                    <p>${bundle.desc}</p>
                    <div class="price">${bundle.price}</div>
                    <button class="btn select-bundle-btn" data-id="${bundle.id}">Select</button>
                `;
                bundleList.appendChild(card);
            });
        } catch (error) {
            console.error('Failed to load bundles:', error);
            bundleList.innerHTML = '<p>Could not load bundles. Please try again later.</p>';
        }
    }

    // 5. Select a Bundle
    bundleList.addEventListener('click', (event) => {
        if (event.target.classList.contains('select-bundle-btn')) {
            const bundleId = event.target.getAttribute('data-id');
            selectedBundleIdInput.value = bundleId;
            showScreen('order');
        }
    });

    // 6. Submit Order Form
    orderForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const formData = new FormData(orderForm);
        currentOrderData = {
            bundle_id: formData.get('bundle_id'),
            network: formData.get('network'),
            name: formData.get('name'),
            contact: formData.get('contact'),
            user: tg.initDataUnsafe.user || null
        };

        await loadPaymentInstructions();
        showScreen('payment');
    });

    // 7. Load Payment Instructions
    async function loadPaymentInstructions() {
        try {
            // In a real app, fetch from the backend
            // const response = await fetch(`${BACKEND_URL}/payment-instructions`);
            // const instructions = await response.json();

            // For now, using sample data:
            const instructions = {
                "title": "Payment Instructions",
                "details": [
                    { "label": "Bank Name", "value": "Global One Bank" },
                    { "label": "Account Number", "value": "123-456-789" },
                    { "label": "Mobile Money", "value": "+1234567890" }
                ],
                "note": "Please use your name as payment reference."
            };

            paymentTitle.textContent = instructions.title;
            paymentDetailsContainer.innerHTML = '';
            instructions.details.forEach(item => {
                paymentDetailsContainer.innerHTML += `
                    <div class="payment-detail-item">
                        <span class="label">${item.label}</span>
                        <span class="value">${item.value}</span>
                    </div>
                `;
            });
            paymentNote.textContent = instructions.note;

        } catch (error) {
            console.error('Failed to load payment instructions:', error);
            paymentDetailsContainer.innerHTML = '<p>Could not load payment details. Please try again.</p>';
        }
    }

    // 8. Confirm Payment
    confirmPaymentBtn.addEventListener('click', () => {
        // Send the final order data to the backend
        tg.sendData(JSON.stringify(currentOrderData));

        // Show the final confirmation screen
        showScreen('confirmation');
    });

    // 9. Continue Shopping
    continueShoppingBtn.addEventListener('click', () => {
        orderForm.reset();
        showScreen('networks'); // Go back to network selection
    });

    // --- Initial Load ---
    showScreen('welcome');

});
