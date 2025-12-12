import React, { useState, useEffect, useMemo, useCallback } from 'react';
import './DashboardApp.css';

// --- Dados Iniciais (Simulando LocalStorage/API) ---
const getInitialState = (key, defaultData) => {
    try {
        const item = localStorage.getItem(key);
        if (item) return JSON.parse(item);
        localStorage.setItem(key, JSON.stringify(defaultData));
        return defaultData;
    } catch (error) {
        console.error("Erro ao acessar LocalStorage", error);
        return defaultData;
    }
};

const sampleRequests = [
    { id: 1, cliente: 'João Silva', veiculo: 'HB20 2018', problema: 'Pane elétrica', dist: '2.3 km', lat: -23.55052, lon: -46.633308, status: 'waiting', valor: null },
    { id: 2, cliente: 'Maria Costa', veiculo: 'Gol 2005', problema: 'Estouro do pneu', dist: '5.4 km', lat: -23.543, lon: -46.635, status: 'assigned', valor: 120 },
    { id: 3, cliente: 'Carlos Pereira', veiculo: 'Uno 2012', problema: 'Bateria', dist: '1.8 km', lat: -23.558, lon: -46.641, status: 'in_service', valor: 250 },
    { id: 4, cliente: 'Lívia Rocha', veiculo: 'Fiesta 2016', problema: 'Alinhamento', dist: '3.1 km', lat: -23.552, lon: -46.62, status: 'waiting', valor: null }
];

const sampleOrders = [
    { id: 'P-001', cliente: 'João Silva', veiculo: 'HB20', status: 'Aguardando', valor: 0, created: '2025-11-25' },
    { id: 'P-002', cliente: 'Carlos Pereira', veiculo: 'Uno', status: 'Em serviço', valor: 250, created: '2025-11-27' },
    { id: 'P-003', cliente: 'Maria Costa', veiculo: 'Gol', status: 'Concluído', valor: '120', created: '2025-11-20' },
    { id: 'P-004', cliente: 'Teste Texto', veiculo: 'Kwid', status: 'Aguardando', valor: null, created: '2025-11-28' }
];

const sampleClients = [
    { id: 1, nome: 'João Silva', telefone: '(11) 9 9999-1111', ultPedido: 'P-001' },
    { id: 2, nome: 'Maria Costa', telefone: '(11) 9 8888-2222', ultPedido: 'P-003' }
];

// --- Funções de Ajuda ---
const formatCurrency = (value) => {
    if (value === null || value === undefined) return '—';
    try {
        const cleaned = String(value).replace(/[^0-9.,-]/g, '').replace(',', '.');
        const n = parseFloat(cleaned);
        if (Number.isFinite(n)) {
            return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
        }
        return String(value);
    } catch (e) {
        return String(value);
    }
};

// --- Componente Gráfico (SVG) ---
const LineChart = ({ data, labels, label, color, minVal, maxVal }) => {
    const min = minVal !== undefined ? minVal : Math.min(...data) * 0.8;
    const max = maxVal !== undefined ? maxVal : Math.max(...data) * 1.2;
    const range = max - min;

    const points = data.map((val, i) => {
        const x = (i / (data.length - 1)) * 100;
        const y = 100 - ((val - min) / range) * 100;
        return `${x},${y}`;
    }).join(' ');

    const dots = data.map((val, i) => {
        const x = (i / (data.length - 1)) * 100;
        const y = 100 - ((val - min) / range) * 100;
        return <circle key={i} cx={`${x}%`} cy={`${y}%`} r="1.5" fill={color} opacity="0.8"/>;
    });

    const labelStep = Math.ceil(labels.length / 5);
    const displayLabels = labels.map((l, i) => 
        i % labelStep === 0 ? <span key={i}>{l}</span> : <span key={i}></span>
    );
    
    const gradientId = `grad-${color.replace('#','')}`;

    return (
        <div className="chart-container">
            <div style={{fontSize: '12px', color: 'var(--muted)', marginBottom: '8px'}}>{label}</div>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{width: '100%', height: '140px', display: 'block'}}>
                <defs>
                    <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" style={{stopColor: color, stopOpacity: 0.3}} />
                        <stop offset="100%" style={{stopColor: color, stopOpacity: 0.05}} />
                    </linearGradient>
                </defs>
                <polyline points={`0,100 ${points} 100,100`} fill={`url(#${gradientId})`} stroke="none"/>
                <polyline points={points} fill="none" stroke={color} strokeWidth="0.5" />
                {dots}
            </svg>
            <div className="chart-labels">{displayLabels}</div>
        </div>
    );
};

// --- Componente Principal ---
export default function DashboardApp() {
    // ESTADOS
    const [activeView, setActiveView] = useState('dashboard');
    const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 1000);
    const [isOnline, setIsOnline] = useState(true);
    const [profileName, setProfileName] = useState(getInitialState('acar_profile_name', 'Oficina Central'));
    const [orders, setOrders] = useState(getInitialState('acar_orders', sampleOrders));
    const [requests, setRequests] = useState(getInitialState('acar_req', sampleRequests));
    const [clients, setClients] = useState(getInitialState('acar_clients', sampleClients));

    // ESTADO DA TELA DE ORDERS
    const [orderSearchQuery, setOrderSearchQuery] = useState('');
    const [orderFilterStatus, setOrderFilterStatus] = useState('all');
    const [orderSort, setOrderSort] = useState('recent');

    // ESTADO DO EXPANDER (DASHBOARD DETAIL)
    const [expanderOpen, setExpanderOpen] = useState(false);
    const [expanderType, setExpanderType] = useState('');
    const [expanderContent, setExpanderContent] = useState(null);

    // EFEITO para salvar o perfil
    useEffect(() => {
        localStorage.setItem('acar_profile_name', profileName);
    }, [profileName]);

    // EFEITO para responsividade da sidebar
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth > 1000) {
                setIsSidebarOpen(true);
            } else {
                setIsSidebarOpen(false);
            }
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // FUNÇÕES DE NAVEGAÇÃO
    const go = useCallback((view) => {
        setActiveView(view);
        setExpanderOpen(false); // Fecha o expander ao mudar de tela
        if (window.innerWidth <= 1000) {
            setIsSidebarOpen(false);
        }
    }, []);

    const toggleSidebar = () => {
        setIsSidebarOpen(prev => !prev);
    };

    const closeSidebar = () => {
        if (window.innerWidth <= 1000) {
            setIsSidebarOpen(false);
        }
    };

    // --- LÓGICA DO EXPANDER (DETALHE DO KPI) ---
    const toggleExpander = useCallback((type) => {
        if (expanderOpen && expanderType === type) {
            setExpanderOpen(false);
            setExpanderType('');
            setExpanderContent(null);
        } else {
            fillExpander(type);
            setExpanderType(type);
            setExpanderOpen(true);
            // Em React, o scrollIntoView pode ser feito após o state ser atualizado
            setTimeout(() => {
                document.getElementById('expander')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 10);
        }
    }, [expanderOpen, expanderType]);


    const closeExpander = () => {
        setExpanderOpen(false);
        setExpanderType('');
        setExpanderContent(null);
    };

    const fillExpander = (type) => {
        // Dados de demo (copiados do JS original)
        const days = Array.from({length: 15}, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (14 - i));
            return d.toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit'});
        });
        const ordersData = [3, 5, 4, 6, 7, 5, 8, 6, 9, 7, 10, 8, 11, 9, 12];
        const serviceData = [1, 2, 1, 3, 2, 2, 3, 2, 4, 3, 4, 3, 5, 4, 5];
        const ratingData = [4.3, 4.4, 4.5, 4.4, 4.6, 4.5, 4.7, 4.6, 4.8, 4.7, 4.6, 4.7, 4.8, 4.7, 4.9];
        const timeData = [35, 32, 30, 28, 30, 27, 25, 28, 26, 24, 27, 25, 23, 25, 22];

        let title = 'Detalhes';
        let content = <p style={{color: 'var(--muted)'}}>Nenhum detalhe disponível.</p>;

        const kpiValue = (id) => document.getElementById(id)?.textContent || 'N/A';

        if (type === 'orders') {
            title = 'Pedidos — últimos 15 dias';
            const totalOrders = ordersData.reduce((a, b) => a + b, 0);
            const trend = (((ordersData[ordersData.length-1] - ordersData[0]) / ordersData[0]) * 100).toFixed(1);
            content = (
                <div style={{display: 'flex', gap: '12px', alignItems: 'center'}}>
                    <div style={{flex: 1}}><LineChart data={ordersData} labels={days} label="Pedidos" color="#06b6d4" /></div>
                    <div style={{width: '240px', paddingLeft: '12px'}}>
                        <p style={{color: 'var(--muted)'}}>Total últimos 15 dias</p>
                        <h2>{totalOrders}</h2>
                        <p style={{color: 'var(--muted)'}}>Pedidos abertos: <strong>{kpiValue('open-orders')}</strong></p>
                        <p style={{color: 'var(--muted)', marginTop: '8px'}}>Tendência: <strong style={{color:'#06b6d4'}}>↑ {trend}%</strong></p>
                    </div>
                </div>
            );
        } else if (type === 'inservice') {
            title = 'Andamento — últimos 15 dias';
            const avgService = (serviceData.reduce((a,b)=>a+b,0)/serviceData.length).toFixed(1);
            content = (
                <div style={{display: 'flex', gap: '12px', alignItems: 'center'}}>
                    <div style={{flex: 1}}><LineChart data={serviceData} labels={days} label="Em serviço" color="#7c3aed" /></div>
                    <div style={{width: '240px', paddingLeft: '12px'}}>
                        <p style={{color: 'var(--muted)'}}>Total em serviço (15d)</p>
                        <h2>{serviceData.reduce((a, b) => a + b, 0)}</h2>
                        <p style={{color: 'var(--muted)'}}>Em atendimento agora: <strong>{kpiValue('in-service')}</strong></p>
                        <p style={{color: 'var(--muted)', marginTop: '8px'}}>Média diária: <strong>{avgService}</strong></p>
                    </div>
                </div>
            );
        } else if (type === 'rating') {
            title = 'Avaliação média — últimos 15 dias';
            const avgRating = (ratingData.reduce((a,b)=>a+b,0)/ratingData.length).toFixed(2);
            content = (
                <div style={{display: 'flex', gap: '12px', alignItems: 'center'}}>
                    <div style={{flex: 1}}><LineChart data={ratingData} labels={days} label="Avaliação" color="#06b6d4" minVal={3.5} maxVal={5} /></div>
                    <div style={{width: '240px', paddingLeft: '12px'}}>
                        <p style={{color: 'var(--muted)'}}>Avaliação atual</p>
                        <h2>{kpiValue('rating')}</h2>
                        <p style={{color: 'var(--muted)', marginTop: '8px'}}>Melhor: <strong>4.9</strong></p>
                        <p style={{color: 'var(--muted)'}}>Média 15d: <strong>{avgRating}</strong></p>
                    </div>
                </div>
            );
        } else if (type === 'avgtime') {
            title = 'Tempo médio (min) — últimos 15 dias';
            const trend = (((timeData[0] - timeData[timeData.length-1]) / timeData[0]) * 100).toFixed(1);
            content = (
                <div style={{display: 'flex', gap: '12px', alignItems: 'center'}}>
                    <div style={{flex: 1}}><LineChart data={timeData} labels={days} label="Tempo (min)" color="#7c3aed" /></div>
                    <div style={{width: '240px', paddingLeft: '12px'}}>
                        <p style={{color: 'var(--muted)'}}>Tempo médio atual</p>
                        <h2>{kpiValue('avg-time')} min</h2>
                        <p style={{color: 'var(--muted)', marginTop: '8px'}}>Redução: <strong style={{color:'#06b6d4'}}>↓ {trend}%</strong></p>
                    </div>
                </div>
            );
        }
        setExpanderContent(content);
    };

    // --- LÓGICA DA PÁGINA ORDERS ---
    const sortedFilteredOrders = useMemo(() => {
        let filtered = orders.filter(o => 
            (orderFilterStatus === 'all' ? true : o.status === orderFilterStatus) &&
            (orderSearchQuery ? (
                String(o.cliente).toLowerCase().includes(orderSearchQuery.toLowerCase()) ||
                String(o.id).toLowerCase().includes(orderSearchQuery.toLowerCase()) ||
                String(o.veiculo).toLowerCase().includes(orderSearchQuery.toLowerCase())
            ) : true)
        );

        return filtered.sort((a, b) => {
            if (orderSort === 'recent') {
                return new Date(b.created) - new Date(a.created);
            }
            // Funções de conversão para float
            const cleanValue = (val) => parseFloat(String(val).replace(/[^0-9.-]/g, '') || 0);
            const na = cleanValue(a.valor);
            const nb = cleanValue(b.valor);

            if (orderSort === 'price-asc') {
                return (isFinite(na) ? na : 0) - (isFinite(nb) ? nb : 0);
            }
            if (orderSort === 'price-desc') {
                return (isFinite(nb) ? nb : 0) - (isFinite(na) ? na : 0);
            }
            return 0;
        });
    }, [orders, orderFilterStatus, orderSearchQuery, orderSort]);

    const handleOrderClick = (id) => {
        alert(`Abrindo ordem ${id} (demo). Aqui você chamaria GET /api/orders/${id}`);
    };

    const handleNewQuote = () => {
        alert('Abrir modal/criar orçamento (integre POST /api/orders)');
    };

    // --- LÓGICA DA PÁGINA REQUESTS ---
    const [selectedRequest, setSelectedRequest] = useState(null);

    const acceptRequest = (id) => {
        alert(`Aceitando pedido #${id}. Integre com PATCH /api/requests/${id}`);
        setRequests(prevRequests => {
            const updated = prevRequests.map(req => 
                req.id === id ? { ...req, status: 'in_service' } : req
            );
            localStorage.setItem('acar_req', JSON.stringify(updated));
            return updated;
        });
        setSelectedRequest(null);
    };

    const showOnMap = (id) => {
        const req = requests.find(x => x.id === id);
        setSelectedRequest(req);
    };

    // --- LÓGICA DA PÁGINA CLIENTS ---
    const handleClientClick = (client) => {
        alert(`Abrir cliente ${client.nome} (GET /api/clients/${client.id})`);
    };

    // --- LÓGICA DA PÁGINA PROFILE ---
    const [profileInput, setProfileInput] = useState(profileName);

    const saveProfile = () => {
        setProfileName(profileInput);
        alert('Perfil salvo localmente. Integre com PUT /api/shops/:id');
    };

    const resetProfile = () => {
        setProfileInput(profileName);
    };

    // --- LÓGICA DA BUSCA GLOBAL ---
    const handleGlobalSearch = (e) => {
        const q = e.target.value.toLowerCase();
        // Lógica de navegação ingênua copiada
        if (q.includes('pedido') || q.includes('ordem')) {
            go('orders');
            setOrderSearchQuery(q); // Aplica o filtro
            return;
        }
        if (q.includes('solic') || q.includes('cliente')) {
            go('requests');
            return;
        }
    };


    // Adiciona ou remove a classe sidebar-open no body
    useEffect(() => {
        document.body.classList.toggle('sidebar-open', isSidebarOpen && window.innerWidth <= 1000);
    }, [isSidebarOpen]);


    // O JSX começa aqui.
    return (
        <>
            <div className="overlay" onClick={closeSidebar}></div>
            <div className="app">
                {/* 1. SIDEBAR */}
                <aside className="sidebar" style={!isSidebarOpen && window.innerWidth <= 1000 ? { display: 'none' } : {}}>
                    <div className="brand">
                        <div className="logo">A</div>
                        <div>
                            <h1>ACARB</h1>
                            <small style={{ color: 'var(--muted)' }}>Painel do mecânico / oficina</small>
                        </div>
                    </div>

                    <div className="nav" role="navigation">
                        {['dashboard', 'orders', 'requests', 'clients', 'patrol', 'profile'].map(view => (
                            <button
                                key={view}
                                className={activeView === view ? 'active' : ''}
                                onClick={() => go(view)}
                                data-view={view}
                            >
                                {view.charAt(0).toUpperCase() + view.slice(1).replace('s', 's ')}
                            </button>
                        ))}
                    </div>

                    <div style={{ marginTop: '18px', color: 'var(--muted)', fontSize: '13px' }}>
                        <div>Disponibilidade: <span id="avail-text">{isOnline ? 'Online' : 'Offline'}</span></div>
                        <div style={{ marginTop: '8px' }}>Atendimentos hoje: <strong id="today-count">3</strong></div>
                    </div>

                    <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
                        <button className="btn primary" onClick={handleNewQuote}>Novo Orçamento</button>
                    </div>

                    <div style={{ marginTop: '12px', fontSize: '12px', color: 'var(--muted)' }}>Versão demo — Integre com seu backend.</div>
                </aside>

                <main>
                    {/* 2. HEADER */}
                    <div className="header">
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <button className="hamburger" id="hamburger" aria-label="Abrir menu" onClick={toggleSidebar}>☰</button>
                            <div className="search">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                                    <path stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35" />
                                    <circle cx="11" cy="11" r="6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                <input id="global-q" placeholder="Buscar... (clientes, pedidos, veículos)" onChange={handleGlobalSearch} />
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            <button className="btn ghost" onClick={() => setIsOnline(prev => !prev)}>Alternar disponibilidade</button>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Olá, <strong id="mechanic-name">{profileName}</strong></div>
                                <div style={{ fontSize: '13px', color: 'var(--muted)' }}>Membro desde <span id="member-since">2025-01-12</span></div>
                            </div>
                        </div>
                    </div>

                    {/* 3. PAGES */}
                    
                    {/* DASHBOARD PAGE */}
                    <section id="dashboard" className={`page ${activeView === 'dashboard' ? 'show' : ''}`}>
                        <div className="kpi-grid" style={{ marginBottom: '12px' }}>
                            {/* KPI 1 */}
                            <div className="card" data-kpi="orders" onClick={() => toggleExpander('orders')}>
                                <h3>Pedidos Abertos</h3>
                                <p id="open-orders">{orders.filter(o => o.status === 'Aguardando').length}</p>
                            </div>
                            {/* KPI 2 */}
                            <div className="card" data-kpi="inservice" onClick={() => toggleExpander('inservice')}>
                                <h3>Em atendimento</h3>
                                <p id="in-service">{orders.filter(o => o.status === 'Em serviço').length}</p>
                            </div>
                            {/* KPI 3 */}
                            <div className="card" data-kpi="rating" onClick={() => toggleExpander('rating')}>
                                <h3>Avaliação média</h3>
                                <p id="rating">4.6</p>
                            </div>
                            {/* KPI 4 */}
                            <div className="card" data-kpi="avgtime" onClick={() => toggleExpander('avgtime')}>
                                <h3>Tempo médio (min)</h3>
                                <p id="avg-time">27</p>
                            </div>
                        </div>

                        <div id="dashboard-grid"
                            style={{ display: 'grid', gridTemplateColumns: expanderOpen ? '1fr' : '1fr 380px', gap: '12px', alignItems: 'start' }}>
                            
                            <div className="panel" id="summary-panel" style={{ display: expanderOpen ? 'none' : 'block' }}>
                                <h3 style={{ marginTop: 0 }}>Resumo rápido</h3>
                                <p style={{ color: 'var(--muted)' }}>Visão limpa com atalhos — clique em qualquer KPI acima para abrir um painel detalhado por baixo.</p>
                                <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                                    <button className="btn primary" onClick={() => go('orders')}>Ir para Ordens</button>
                                    <button className="btn ghost" onClick={() => go('requests')}>Ver Solicitações</button>
                                </div>
                            </div>

                            <div className="panel" id="stats-panel" style={{ display: expanderOpen ? 'none' : 'block' }}>
                                <h3 style={{ marginTop: 0 }}>Estatísticas rápidas</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><small style={{ color: 'var(--muted)' }}>Total atendimentos (mês)</small><strong id="total-month">42</strong></div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><small style={{ color: 'var(--muted)' }}>Receita estimada</small><strong id="revenue">R$ 8.314</strong></div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><small style={{ color: 'var(--muted)' }}>Tempo médio resposta</small><strong id="resp-time">9 min</strong></div>
                                </div>
                            </div>
                        </div>

                        {/* Expander */}
                        <div id="expander" className={`expander ${expanderOpen ? 'open' : ''}`} aria-hidden={!expanderOpen} data-type={expanderType}>
                            <button className="close" onClick={closeExpander}>✕</button>
                            <h3 id="expander-title">Detalhes</h3>
                            <div id="expander-content">
                                {expanderContent}
                            </div>
                        </div>
                    </section>

                    {/* ORDERS PAGE */}
                    <section id="orders" className={`page ${activeView === 'orders' ? 'show' : ''}`}>
                        <h2>Ordens / Pedidos</h2>
                        <div className="controls">
                            <input 
                                id="order-search" 
                                placeholder="Procurar por cliente, veículo ou id" 
                                value={orderSearchQuery}
                                onChange={(e) => setOrderSearchQuery(e.target.value)}
                            />
                            <select id="filter-status" value={orderFilterStatus} onChange={(e) => setOrderFilterStatus(e.target.value)}>
                                <option value="all">Todos os status</option>
                                <option>Em serviço</option>
                                <option>Concluído</option>
                                <option>Aguardando</option>
                            </select>
                            <select id="sort-orders" value={orderSort} onChange={(e) => setOrderSort(e.target.value)}>
                                <option value="recent">Mais recentes</option>
                                <option value="price-asc">Preço ↑</option>
                                <option value="price-desc">Preço ↓</option>
                            </select>
                            <div style={{ marginLeft: 'auto' }}><button className="btn primary" onClick={handleNewQuote}>Criar Orçamento</button></div>
                        </div>

                        <div className="panel" style={{ marginTop: '8px' }}>
                            <table id="orders-table">
                                <thead>
                                    <tr>
                                        <th>Pedido</th>
                                        <th>Cliente</th>
                                        <th>Veículo</th>
                                        <th>Status</th>
                                        <th>Valor</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sortedFilteredOrders.map(order => (
                                        <tr key={order.id}>
                                            <td>{order.id}</td>
                                            <td>{order.cliente}</td>
                                            <td>{order.veiculo}</td>
                                            <td>{order.status}</td>
                                            <td>{order.valor === 0 ? '—' : `R$ ${formatCurrency(order.valor)}`}</td>
                                            <td><button className='btn ghost' onClick={() => handleOrderClick(order.id)}>Abrir</button></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div style={{ marginTop: '12px', color: 'var(--muted)', fontSize: '13px' }}>Observação: aqui você pode ligar o endpoint GET /api/orders e aplicar paginação (ex.: ?page=1&limit=20). Para atualizar status use PATCH /api/orders/:id.</div>
                    </section>
                    
                    {/* REQUESTS PAGE */}
                    <section id="requests" className={`page ${activeView === 'requests' ? 'show' : ''}`}>
                        <h2>Solicitações recentes — Lista & Mapa</h2>
                        <div className="request-list" id="requests-list">
                            {requests.map(r => (
                                <div key={r.id} className="request-item">
                                    <div style={{width:'56px', height:'56px', borderRadius:'8px', background:'linear-gradient(180deg,rgba(255,255,255,0.02),transparent)', display:'flex', alignItems:'center', justifyContent:'center'}}>
                                        <div style={{fontSize:'12px', color:'var(--muted'}}>{r.dist}</div>
                                    </div>
                                    <div className='meta'>
                                        <strong>{r.cliente}</strong>
                                        <div style={{fontSize:'13px', color:'var(--muted)'}}>{r.veiculo} • {r.problema}</div>
                                    </div>
                                    <div style={{textAlign:'right'}}>
                                        <small style={{color:'var(--muted)'}}>#{r.id}</small>
                                        <div style={{marginTop:'8px', display:'flex', gap:'6px', justifyContent:'flex-end'}}>
                                            <button className='btn primary' onClick={() => acceptRequest(r.id)}>Aceitar</button>
                                            <button className='btn ghost' onClick={() => showOnMap(r.id)}>Ver mapa</button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="map" id="map-area">
                            {selectedRequest ? (
                                <div style={{textAlign:'center'}}>
                                    <strong>{selectedRequest.cliente}</strong>
                                    <div style={{color:'var(--muted)'}}>{selectedRequest.veiculo} • {selectedRequest.problema}</div>
                                    <div style={{marginTop:'10px', color:'var(--muted)'}}>Distância aproximada: {selectedRequest.dist}</div>
                                    <div style={{marginTop:'14px'}}><button className='btn primary' onClick={() => acceptRequest(selectedRequest.id)}>Aceitar e navegar</button></div>
                                </div>
                            ) : (
                                <>
                                    Mapbox / Google Maps placeholder<br />
                                    <small style={{ color: 'var(--muted)' }}>Clique em uma solicitação para ver rota / distância exata.</small>
                                </>
                            )}
                        </div>

                        <div style={{ marginTop: '12px', color: 'var(--muted)', fontSize: '13px' }}>Observação: conecte aqui o serviço de mapas (Mapbox/Google Maps). Quando usar a API, carregue GET /api/requests e inclua coords {'{lat,lon}'} para cada solicitação. No clique chame rota /directions do provedor para desenhar o trajeto.</div>
                    </section>

                    {/* CLIENTS PAGE */}
                    <section id="clients" className={`page ${activeView === 'clients' ? 'show' : ''}`}>
                        <h2>Clientes</h2>
                        <div className="clients-grid" id="clients-grid">
                            {clients.map(client => (
                                <div key={client.id} className="client-card">
                                    <strong>{client.nome}</strong>
                                    <div style={{color:'var(--muted)'}}>{client.telefone}</div>
                                    <div style={{marginTop:'8px'}}>
                                        <button className='btn ghost' onClick={() => handleClientClick(client)}>Abrir</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* PATROL PAGE */}
                    <section id="patrol" className={`page ${activeView === 'patrol' ? 'show' : ''}`}>
                        <h2>Patrulha</h2>
                        <div className="panel">
                            <p style={{ color: 'var(--muted)' }}>Tela dedicada a patrulha: aqui você pode iniciar rastreamento, ver heatmap de solicitações e traçar rotas de ronda. Integre com /api/patrol e com o mapa.</p>
                            <div style={{ marginTop: '12px' }}><button className="btn primary">Iniciar patrulha</button></div>
                        </div>
                    </section>

                    {/* PROFILE PAGE */}
                    <section id="profile" className={`page ${activeView === 'profile' ? 'show' : ''}`}>
                        <h2>Perfil da Oficina</h2>
                        <div className="panel">
                            <label style={{ fontSize: '13px', color: 'var(--muted)' }}>Nome</label>
                            <input 
                                id="profile-name"
                                value={profileInput}
                                onChange={(e) => setProfileInput(e.target.value)}
                                style={{ width: '100%', marginTop: '6px', padding: '10px', borderRadius: '8px', border: 0, background: 'rgba(255,255,255,0.02)' }}
                            />
                            <div style={{ marginTop: '12px', display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                <button className="btn ghost" onClick={resetProfile}>Cancelar</button>
                                <button className="btn primary" onClick={saveProfile}>Salvar</button>
                            </div>
                            <div style={{ marginTop: '12px', color: 'var(--muted)', fontSize: '13px' }}>Observação: salvar via POST /api/mechanics/:id ou PUT /api/shops/:id</div>
                        </div>
                    </section>

                </main>
            </div>
        </>
    );
}

