document.addEventListener('DOMContentLoaded', () => {

    /* --- Navbar Scroll Effect --- */
    const navbar = document.getElementById('navbar');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    /* --- Mobile Menu Toggle --- */
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (mobileBtn && navLinks) {
        mobileBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');

            // Toggle hamburger animation
            const spans = mobileBtn.querySelectorAll('span');
            if (navLinks.classList.contains('active')) {
                spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
                spans[1].style.opacity = '0';
                spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
            } else {
                spans[0].style.transform = 'none';
                spans[1].style.opacity = '1';
                spans[2].style.transform = 'none';
            }
        });
    }

    /* --- Loan Simulator Logic --- */
    const montantInput = document.getElementById('montant');
    const dureeInput = document.getElementById('duree');
    const typeSelect = document.getElementById('type-projet');

    const montantVal = document.getElementById('montant-val');
    const dureeVal = document.getElementById('duree-val');
    const mensualiteBox = document.getElementById('mensualite-box');
    const coutTotalBox = document.getElementById('cout-total');

    // Mettre à jour l'affichage au format monnaie de manière jolie
    function formatMoney(num) {
        return new Intl.NumberFormat('fr-FR').format(Math.round(num));
    }

    function calculateLoan() {
        if (!montantInput || !dureeInput || !typeSelect) return;

        const capital = parseFloat(montantInput.value);
        const annees = parseFloat(dureeInput.value);
        const tauxAnnuel = parseFloat(typeSelect.value); // ex: 0.025 pour 2.5%

        // Mise à jour de l'UI des inputs
        montantVal.textContent = formatMoney(capital);
        dureeVal.textContent = annees;

        // Formule de la mensualité: M = [ C * (t/12) ] / [ 1 - (1 + t/12)^(-12*n) ]
        const mois = annees * 12;
        const tauxMensuel = tauxAnnuel / 12;

        let mensualite = 0;
        let coutTotal = 0;

        if (tauxAnnuel > 0) {
            mensualite = (capital * tauxMensuel) / (1 - Math.pow(1 + tauxMensuel, -mois));
            coutTotal = (mensualite * mois) - capital;
        } else {
            // Taux zéro
            mensualite = capital / mois;
            coutTotal = 0;
        }

        mensualiteBox.innerHTML = `${formatMoney(mensualite)} € <span class="result-mois">/mois</span>`;
        coutTotalBox.textContent = formatMoney(coutTotal);
    }

    // Event listeners pour le simulateur
    if (montantInput && dureeInput && typeSelect) {
        montantInput.addEventListener('input', calculateLoan);
        dureeInput.addEventListener('input', calculateLoan);
        typeSelect.addEventListener('change', calculateLoan);

        // Init form
        calculateLoan();
    }


    /* --- Intersection Observer pour défilement animé --- */
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Animer une seule fois
            }
        });
    }, observerOptions);

    const animatedElements = document.querySelectorAll('.fade-in-up');
    animatedElements.forEach(el => observer.observe(el));

    /* --- Auth & Redirections --- */
    // Redirige tous les boutons "Ouvrir un compte" vers register.html
    document.querySelectorAll('.btn-outline, .btn-primary').forEach(btn => {
        if (btn.textContent.includes('Ouvrir un compte') && btn.tagName === 'BUTTON') {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                window.location.href = 'register.html';
            });
        }
    });

    // Redirige Espace Client
    document.querySelectorAll('.login-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const isLoggedIn = localStorage.getItem('nexus_token');
            window.location.href = isLoggedIn ? 'dashboard.html' : 'login.html';
        });
    });

    /* --- Register Flow --- */
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const nom = document.getElementById('nom').value;
            const email = document.getElementById('regEmail').value;
            const password = document.getElementById('regPassword').value;
            
            try {
                const res = await fetch('/api/auth/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ nom, email, password })
                });
                
                const data = await res.json();
                
                if (res.ok) {
                    alert('Compte créé avec succès ! Connectez-vous.');
                    window.location.href = 'login.html';
                } else {
                    alert(data.message || 'Erreur lors de l\'inscription');
                }
            } catch (err) {
                console.error(err);
                alert('Erreur de connexion au serveur');
            }
        });
    }

    /* --- Login Flow --- */
    const loginForm = document.getElementById('loginForm');
    const loginError = document.getElementById('loginError');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            try {
                const res = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
                
                const data = await res.json();
                
                if (res.ok) {
                    localStorage.setItem('nexus_token', data.token);
                    window.location.href = 'dashboard.html';
                } else {
                    loginError.style.display = 'block';
                    loginError.textContent = data.message || 'Identifiants invalides';
                }
            } catch (err) {
                console.error(err);
                loginError.style.display = 'block';
                loginError.textContent = 'Erreur de connexion au serveur';
            }
        });
    }

    /* --- Dashboard Flow --- */
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('nexus_token');
            window.location.href = 'index.html';
        });
    }
    
    // Afficher nom dans l'espace client
    const userNameDisplay = document.getElementById('userNameDisplay');
    if (userNameDisplay) {
        const token = localStorage.getItem('nexus_token');
        if (token) {
            fetch('/api/user/profile', {
                headers: { 'x-auth-token': token }
            })
            .then(res => {
                if (!res.ok) throw new Error('Token invalide');
                return res.json();
            })
            .then(user => {
                userNameDisplay.textContent = 'Bonjour, ' + user.nom.split(' ')[0];
                const soldeEl = document.getElementById('userBalance');
                if (soldeEl) {
                    soldeEl.textContent = new Intl.NumberFormat('fr-FR').format(user.solde) + ' €';
                }
                
                const txList = document.getElementById('transactionsList');
                if (txList) {
                    if (user.transactions && user.transactions.length > 0) {
                        txList.innerHTML = '';
                        user.transactions.forEach(tx => {
                            const dateStr = new Date(tx.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
                            const isPositive = tx.typeTx === 'positive';
                            const sign = isPositive ? '+' : '-';
                            const amountClass = isPositive ? 'positive' : 'negative';
                            const amountFmt = new Intl.NumberFormat('fr-FR').format(Math.abs(tx.montant));
                            
                            txList.innerHTML += `
                                <div class="tx-item">
                                    <div class="tx-info">
                                        <h4>${tx.titre}</h4>
                                        <p>${dateStr}</p>
                                    </div>
                                    <div class="tx-amount ${amountClass}">${sign} ${amountFmt} €</div>
                                </div>
                            `;
                        });
                    } else {
                        txList.innerHTML = '<p style="color:#8892B0;">Aucune transaction pour le moment.</p>';
                    }
                }
            })
            .catch(err => {
                console.error(err);
                localStorage.removeItem('nexus_token');
                window.location.href = 'login.html';
            });
        } else {
            window.location.href = 'login.html';
        }
    }

    // --- Tabs Navigation ---
    const tabLinks = document.querySelectorAll('.tab-link');
    const tabContents = document.querySelectorAll('.tab-content');
    
    if (tabLinks.length > 0) {
        tabLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                tabLinks.forEach(l => l.classList.remove('active'));
                tabContents.forEach(c => { c.style.display = 'none'; c.classList.remove('active'); });
                
                link.classList.add('active');
                const targetId = link.getAttribute('data-tab');
                const targetContent = document.getElementById(targetId);
                if (targetContent) {
                    targetContent.style.display = 'block';
                    setTimeout(() => targetContent.classList.add('active'), 10);
                }
            });
        });
    }

    // --- Transfer Flow ---
    const transferForm = document.getElementById('transferForm');
    const transferError = document.getElementById('transferError');
    const transferSuccess = document.getElementById('transferSuccess');
    
    if (transferForm) {
        transferForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            transferError.style.display = 'none';
            transferSuccess.style.display = 'none';
            
            const emailDestinataire = document.getElementById('destEmail').value;
            const montant = document.getElementById('montantTransfert').value;
            const token = localStorage.getItem('nexus_token');
            
            try {
                const res = await fetch('/api/user/transfer', {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                        'x-auth-token': token
                    },
                    body: JSON.stringify({ emailDestinataire, montant })
                });
                
                const data = await res.json();
                
                if (res.ok) {
                    transferSuccess.textContent = data.message;
                    transferSuccess.style.display = 'block';
                    transferForm.reset();
                    setTimeout(() => window.location.reload(), 2000);
                } else {
                    transferError.textContent = data.message || 'Erreur lors du virement';
                    transferError.style.display = 'block';
                }
            } catch (err) {
                console.error(err);
                transferError.textContent = 'Erreur de connexion au serveur';
                transferError.style.display = 'block';
            }
        });
    }

    /* --- Contact Form Flow --- */
    const contactMessageForm = document.getElementById('contactMessageForm');
    if (contactMessageForm) {
        contactMessageForm.addEventListener('submit', (e) => {
            e.preventDefault();
            alert('Merci pour votre message ! Un conseiller vous recontactera très prochainement.');
            contactMessageForm.reset();
        });
    }

});
