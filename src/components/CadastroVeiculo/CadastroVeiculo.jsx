import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Ícones SVG inline para evitar dependências externas
const CarIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><path fill="currentColor" d="M144 192C144 139.2 186.7 96 239.1 96h97.9c53.3 0 96 42.7 96 96v50.2c-29.2 4.4-52 29.5-52 59.8v10.5c0 30.3 22.8 55.4 52 59.8V416c0 17.6-14.4 32-32 32H176c-17.6 0-32-14.4-32-32V320c0-30.3 22.8-55.4 52-59.8V192zM176 192c0-26.5 21.5-48 48-48h176c26.5 0 48 21.5 48 48v48H176v-48zM304 352a16 16 0 1 0 0 32 16 16 0 1 0 0-32zm-96 0a16 16 0 1 0 0 32 16 16 0 1 0 0-32zm208-16v-64h-32v64h32zM144 288v-64h-32v64h32z"/></svg>
);
const SpinnerIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="currentColor" d="M224 32c0-17.7 14.3-32 32-32s32 14.3 32 32V64c0 17.7-14.3 32-32 32s-32-14.3-32-32V32zm128 32c-17.7 0-32 14.3-32 32s14.3 32 32 32h17.1c3.1 0 6.1-.5 8.9-1.5 17.8-6.4 24.3-27.1 17.9-44.9s-27.1-24.3-44.9-17.9c-2.8 1-5.8 1.5-8.9 1.5H352zm64 128c0-17.7 14.3-32 32-32s32 14.3 32 32v32c0 17.7-14.3 32-32 32s-32-14.3-32-32V192zM480 352c-17.7 0-32 14.3-32 32s14.3 32 32 32h17.1c3.1 0 6.1-.5 8.9-1.5 17.8-6.4 24.3-27.1 17.9-44.9s-27.1-24.3-44.9-17.9c-2.8 1-5.8 1.5-8.9 1.5H480zM352 448c0 17.7 14.3 32 32 32s32-14.3 32-32v-32c0-17.7-14.3-32-32-32s-32 14.3-32 32v32zm-128 0c-17.7 0-32 14.3-32 32s14.3 32 32 32h17.1c3.1 0 6.1-.5 8.9-1.5 17.8-6.4 24.3-27.1 17.9-44.9s-27.1-24.3-44.9-17.9c-2.8 1-5.8 1.5-8.9 1.5H224zM96 352c0-17.7 14.3-32 32-32s32 14.3 32 32v32c0 17.7-14.3 32-32 32s-32-14.3-32-32V352zm0-128c0-17.7 14.3-32 32-32s32 14.3 32 32v32c0 17.7-14.3 32-32 32s-32-14.3-32-32V224zm32-128c17.7 0 32-14.3 32-32s-14.3-32-32-32h-17.1c-3.1 0-6.1 .5-8.9 1.5-17.8 6.4-24.3 27.1-17.9 44.9s27.1 24.3 44.9 17.9c2.8-1 5.8-1.5 8.9-1.5H128z"/></svg>
);


// 🚨 CORREÇÃO DE CAMINHO 🚨
import { useAuth } from '../../contexts/AuthContext'; 
import { db, collection, addDoc } from '../../firebase'; 
import { BRANDS, MODELS_BY_BRAND, YEARS, TRANSMISSIONS, FUEL_TYPES } from '../../data/vehicleData'; 

import './CadastroVeiculo.css'; // Importa os estilos

const CadastroVeiculo = () => {
    // Busca informações do usuário logado
    const { currentUser, loading } = useAuth();
    const navigate = useNavigate();
    
    // Estado do formulário
    const [formData, setFormData] = useState({
        brand: '',
        model: '',
        year: '',
        plate: '',
        transmission: '',
        fuelType: '',
    });
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    
    // Estados para o Dropdown de Busca
    const [brandSearch, setBrandSearch] = useState('');
    const [showBrandDropdown, setShowBrandDropdown] = useState(false);
    const [modelSearch, setModelSearch] = useState('');
    const [showModelDropdown, setShowModelDropdown] = useState(false);
    const [yearSearch, setYearSearch] = useState('');
    const [showYearDropdown, setShowYearDropdown] = useState(false);


    // Verifica se o Auth está pronto e se o usuário está logado
    if (loading) {
        return <div className="loading-state"><SpinnerIcon className="spinner icon-loading" /> Carregando autenticação...</div>;
    }

    if (!currentUser) {
        // Se não houver usuário, redireciona para a página de login
        navigate('/auth');
        return null;
    }


    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    // Funções de Seleção para os Dropdowns de Busca
    const handleBrandSelect = (brand) => {
        setFormData(prev => ({ ...prev, brand: brand, model: '' })); 
        setBrandSearch(brand);
        setModelSearch('');
        setShowBrandDropdown(false);
    };

    const handleModelSelect = (model) => {
        setFormData(prev => ({ ...prev, model: model }));
        setModelSearch(model);
        setShowModelDropdown(false);
    };
    
    const handleYearSelect = (year) => {
        setFormData(prev => ({ ...prev, year: year }));
        setYearSearch(year);
        setShowYearDropdown(false);
    };

    // Filtros para o Dropdown de Busca
    const filteredBrands = BRANDS.filter(brand => 
        brand.toLowerCase().includes(brandSearch.toLowerCase())
    );

    const filteredModels = formData.brand && MODELS_BY_BRAND[formData.brand] 
        ? MODELS_BY_BRAND[formData.brand].filter(model => 
              model.toLowerCase().includes(modelSearch.toLowerCase())
          )
        : [];
        
    const filteredYears = YEARS.filter(year => 
        year.includes(yearSearch)
    );
    
    // 🌟 FUNÇÃO DE ENVIO PARA O FIREBASE 🌟
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!currentUser) {
            setError("Você precisa estar logado para cadastrar um veículo.");
            return;
        }

        if (!formData.brand || !formData.model || !formData.year) {
            setError("Por favor, preencha a Marca, Modelo e Ano, que são obrigatórios.");
            return;
        }

        setIsSubmitting(true);

        // Prepara os dados do veículo para o Firestore
        const vehicleData = {
            ...formData,
            userId: currentUser.uid, // 🔑 CHAVE: Associa o veículo ao usuário logado
            createdAt: new Date(),
        };

        try {
            // Referência à coleção 'vehicles'
            const docRef = await addDoc(collection(db, "vehicles"), vehicleData);
            
            console.log("✅ VEÍCULO CADASTRADO COM SUCESSO. Document ID:", docRef.id);
            // Uso de alert substituído por modal/notificação simulada
            alert(`Veículo ${formData.brand} ${formData.model} cadastrado com sucesso! ID: ${docRef.id}`);

            // Redireciona para o perfil após sucesso
            navigate("/perfil");
            
        } catch (err) {
            console.error("❌ Erro ao cadastrar veículo no Firebase:", err);
            setError("Ocorreu um erro ao salvar o veículo. Verifique a conexão e permissões.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="registration-container">
            <div className="registration-card">
                <h2 className="registration-title"><CarIcon className="icon-car" /> Cadastro de Veículo</h2>
                
                {error && <div className="registration-message error" role="alert">{error}</div>}

                <form onSubmit={handleSubmit} className="registration-form">
                    
                    <div className="form-grid">
                        
                        {/* 1. Marca */}
                        <div className="form-group dropdown-wrapper">
                            <label>Marca*</label>
                            <input
                                type="text"
                                placeholder="Buscar Marca"
                                value={brandSearch} 
                                onChange={(e) => {
                                    setBrandSearch(e.target.value);
                                    setShowBrandDropdown(true);
                                }}
                                onFocus={() => setShowBrandDropdown(true)}
                                onBlur={() => setTimeout(() => setShowBrandDropdown(false), 200)}
                                required
                            />
                            {showBrandDropdown && filteredBrands.length > 0 && (
                                <div className="dropdown-list">
                                    {filteredBrands.map((brand) => (
                                        <div
                                            key={brand}
                                            onMouseDown={(e) => e.preventDefault()} // Previne onBlur
                                            onClick={() => handleBrandSelect(brand)}
                                            className={formData.brand === brand ? 'dropdown-item active' : 'dropdown-item'}
                                        >
                                            {brand}
                                        </div>
                                    ))}
                                </div>
                            )}
                            {formData.brand && <p className="selection-info">Selecionado: <strong>{formData.brand}</strong></p>}
                        </div>
                        
                        {/* 2. Modelo */}
                        <div className="form-group dropdown-wrapper">
                            <label>Modelo*</label>
                            <input
                                type="text"
                                placeholder={formData.brand ? "Buscar Modelo" : "Selecione a Marca primeiro"}
                                value={modelSearch} 
                                onChange={(e) => {
                                    setModelSearch(e.target.value);
                                    setShowModelDropdown(true);
                                }}
                                onFocus={() => formData.brand && setShowModelDropdown(true)}
                                onBlur={() => setTimeout(() => setShowModelDropdown(false), 200)}
                                disabled={!formData.brand}
                                required
                            />
                            {showModelDropdown && formData.brand && filteredModels.length > 0 && (
                                <div className="dropdown-list">
                                    {filteredModels.map((model) => (
                                        <div
                                            key={model}
                                            onMouseDown={(e) => e.preventDefault()} // Previne onBlur
                                            onClick={() => handleModelSelect(model)}
                                            className={formData.model === model ? 'dropdown-item active' : 'dropdown-item'}
                                        >
                                            {model}
                                        </div>
                                    ))}
                                </div>
                            )}
                            {formData.model && <p className="selection-info">Selecionado: <strong>{formData.model}</strong></p>}
                        </div>

                        {/* 3. Ano */}
                        <div className="form-group dropdown-wrapper">
                            <label>Ano*</label>
                            <input
                                type="text"
                                placeholder="Buscar Ano"
                                value={yearSearch} 
                                onChange={(e) => {
                                    setYearSearch(e.target.value);
                                    setShowYearDropdown(true);
                                }}
                                onFocus={() => setShowYearDropdown(true)}
                                onBlur={() => setTimeout(() => setShowYearDropdown(false), 200)}
                                required
                            />
                            {showYearDropdown && filteredYears.length > 0 && (
                                <div className="dropdown-list">
                                    {filteredYears.map((year) => (
                                        <div
                                            key={year}
                                            onMouseDown={(e) => e.preventDefault()} // Previne onBlur
                                            onClick={() => handleYearSelect(year)}
                                            className={formData.year === year ? 'dropdown-item active' : 'dropdown-item'}
                                        >
                                            {year}
                                        </div>
                                    ))}
                                </div>
                            )}
                             {formData.year && <p className="selection-info">Selecionado: <strong>{formData.year}</strong></p>}
                        </div>
                        
                        {/* 4. Placa (Opcional) */}
                        <div className="form-group">
                            <label>Placa (Opcional)</label>
                            <input
                                type="text"
                                name="plate"
                                placeholder="Ex: ABC1D23"
                                value={formData.plate}
                                onChange={handleChange}
                                maxLength={7}
                            />
                        </div>
                        
                        {/* 5. Transmissão */}
                        <div className="form-group">
                            <label>Transmissão</label>
                            <select 
                                name="transmission" 
                                value={formData.transmission} 
                                onChange={handleChange} 
                            >
                                <option value="">Selecione</option>
                                {TRANSMISSIONS.map(t => (
                                    <option key={t} value={t}>{t}</option>
                                ))}
                            </select>
                        </div>

                        {/* 6. Tipo de Combustível */}
                        <div className="form-group">
                            <label>Combustível</label>
                            <select 
                                name="fuelType" 
                                value={formData.fuelType} 
                                onChange={handleChange} 
                            >
                                <option value="">Selecione</option>
                                {FUEL_TYPES.map(f => (
                                    <option key={f} value={f}>{f}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Botões */}
                    <button type="button" className="btn btn-secondary" onClick={() => navigate("/perfil")}>
                        Voltar ao Perfil
                    </button>
                    
                    <button 
                        type="submit" 
                        className="btn btn-primary"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? <><SpinnerIcon className="spinner icon-loading" /> Cadastrando...</> : 'Cadastrar Veículo'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CadastroVeiculo;