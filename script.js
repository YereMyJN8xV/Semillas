document.addEventListener('DOMContentLoaded', function() {
  // Estado de la aplicación
  const appState = {
    currentSection: 'inicio',
    resources: [],
    reminders: [],
    chatHistory: [],
    summaryHistory: [],
    quizScore: 0,
    userPreferences: {}
  };

  // Referencias a elementos DOM
  const DOM = {
    mobileMenuButton: document.getElementById('mobile-menu-button'),
    mobileMenu: document.getElementById('mobile-menu'),
    sections: {
      inicio: document.getElementById('inicio'),
      prevencion: document.getElementById('prevencion'),
      recursos: document.getElementById('recursos'),
      recordatorios: document.getElementById('recordatorios'),
      historial: document.getElementById('historial')
    },
    navLinks: document.querySelectorAll('.nav-link'),
    mobileNavLinks: document.querySelectorAll('.mobile-nav-link'),
    chatbotToggle: document.getElementById('chatbot-toggle'),
    chatbotWindow: document.getElementById('chatbot-window'),
    closeChat: document.getElementById('close-chat'),
    openChatBtn: document.getElementById('open-chat-btn'),
    chatForm: document.getElementById('chat-form'),
    chatInput: document.getElementById('chat-input'),
    chatMessages: document.getElementById('chat-messages'),
    reminderForm: document.getElementById('reminder-form'),
    remindersList: document.getElementById('reminders-list'),
    resourcesContainer: document.getElementById('resources-container'),
    notificationsContainer: document.getElementById('notifications-container'),
    modalContainer: document.getElementById('modal-container')
  };

  // Inicialización
  init();

  function init() {
    loadFromStorage();
    showSection('inicio');
    setupEventListeners();
    initializeResources();
    displayReminders();
    setupDateValidation();
  }

  // Configurar event listeners
  function setupEventListeners() {
    // Navegación
    DOM.mobileMenuButton.addEventListener('click', toggleMobileMenu);
    
    DOM.navLinks.forEach(link => {
      link.addEventListener('click', (e) => handleNavigation(e, link));
    });
    
    DOM.mobileNavLinks.forEach(link => {
      link.addEventListener('click', (e) => handleNavigation(e, link));
    });

    // Botones de navegación dinámicos
    document.addEventListener('click', function(e) {
      if (e.target.classList.contains('nav-btn')) {
        const section = e.target.getAttribute('data-section');
        showSection(section);
      }
    });

    // Chatbot
    DOM.chatbotToggle.addEventListener('click', toggleChatbot);
    DOM.closeChat.addEventListener('click', closeChatbot);
    DOM.openChatBtn.addEventListener('click', openChatbot);
    DOM.chatForm.addEventListener('submit', handleChatSubmit);

    // Recordatorios
    DOM.reminderForm.addEventListener('submit', handleReminderSubmit);

    // Botones informativos
    document.addEventListener('click', function(e) {
      if (e.target.classList.contains('info-btn') || e.target.closest('.info-btn')) {
        const button = e.target.classList.contains('info-btn') ? e.target : e.target.closest('.info-btn');
        const infoType = button.getAttribute('data-info');
        showInfoModal(infoType);
      }
    });

    // Quiz de prevención
    const quizBtn = document.getElementById('prevention-quiz-btn');
    if (quizBtn) {
      quizBtn.addEventListener('click', startPreventionQuiz);
    }

    // Recursos
    const refreshBtn = document.getElementById('refresh-resources');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', refreshResources);
    }

    const addResourceBtn = document.getElementById('add-resource-btn');
    if (addResourceBtn) {
      addResourceBtn.addEventListener('click', showAddResourceModal);
    }

    // Filtros de recursos
    document.addEventListener('click', function(e) {
      if (e.target.classList.contains('filter-btn')) {
        handleResourceFilter(e.target);
      }
    });

    // Historial
    const clearChatBtn = document.getElementById('clear-chat-history');
    const clearSummaryBtn = document.getElementById('clear-summary-history');
    
    if (clearChatBtn) {
      clearChatBtn.addEventListener('click', () => clearHistory('chat'));
    }
    
    if (clearSummaryBtn) {
      clearSummaryBtn.addEventListener('click', () => clearHistory('summary'));
    }

    // Ordenar recordatorios
    const sortBtn = document.getElementById('sort-reminders');
    if (sortBtn) {
      sortBtn.addEventListener('click', sortReminders);
    }

    // Cerrar modal al hacer click fuera
    document.addEventListener('click', function(e) {
      if (e.target.classList.contains('modal-overlay')) {
        closeModal();
      }
    });
  }

  // Navegación
  function handleNavigation(e, link) {
    e.preventDefault();
    const sectionId = link.getAttribute('data-section');
    showSection(sectionId);
    
    if (DOM.mobileMenu) {
      DOM.mobileMenu.classList.add('hidden');
    }
  }

  function showSection(sectionId) {
    // Ocultar todas las secciones
    Object.values(DOM.sections).forEach(section => {
      if (section) section.classList.add('hidden');
    });
    
    // Mostrar la sección seleccionada
    if (DOM.sections[sectionId]) {
      DOM.sections[sectionId].classList.remove('hidden');
      DOM.sections[sectionId].classList.add('fade-in');
    }
    
    // Actualizar navegación
    updateNavigation(sectionId);
    appState.currentSection = sectionId;

    // Cargar contenido específico de la sección
    switch(sectionId) {
      case 'historial':
        displayChatHistory();
        displaySummaryHistory();
        break;
      case 'recursos':
        displayResources();
        break;
    }
  }

  function updateNavigation(activeSection) {
    DOM.navLinks.forEach(link => {
      const section = link.getAttribute('data-section');
      if (section === activeSection) {
        link.classList.add('border-blue-500', 'text-gray-900');
        link.classList.remove('border-transparent', 'text-gray-500');
      } else {
        link.classList.remove('border-blue-500', 'text-gray-900');
        link.classList.add('border-transparent', 'text-gray-500');
      }
    });
  }

  function toggleMobileMenu() {
    DOM.mobileMenu.classList.toggle('hidden');
  }

  // Chatbot
  function toggleChatbot() {
    DOM.chatbotWindow.classList.toggle('hidden');
    if (!DOM.chatbotWindow.classList.contains('hidden')) {
      DOM.chatInput.focus();
    }
  }

  function openChatbot() {
    DOM.chatbotWindow.classList.remove('hidden');
    DOM.chatInput.focus();
  }

  function closeChatbot() {
    DOM.chatbotWindow.classList.add('hidden');
  }

  function handleChatSubmit(e) {
    e.preventDefault();
    const message = DOM.chatInput.value.trim();
    
    if (message) {
      addChatMessage(message, true);
      DOM.chatInput.value = '';
      
      // Simular respuesta del bot
      showTypingIndicator();
      
      setTimeout(() => {
        removeTypingIndicator();
        const response = generateBotResponse(message);
        addChatMessage(response, false);
        saveChatToHistory(message, response);
      }, Math.random() * 2000 + 1000); // Respuesta aleatoria entre 1-3 segundos
    }
  }

  function addChatMessage(message, isUser) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `flex items-start mb-4 ${isUser ? 'justify-end' : ''}`;
    
    const messageContent = document.createElement('div');
    messageContent.className = isUser 
      ? 'bg-blue-600 text-white rounded-lg p-3 max-w-[80%] ml-4'
      : 'bg-blue-100 rounded-lg p-3 max-w-[80%] mr-4';
    
    const messageText = document.createElement('p');
    messageText.className = isUser ? 'text-white' : 'text-gray-800';
    messageText.textContent = message;
    
    messageContent.appendChild(messageText);
    messageDiv.appendChild(messageContent);
    DOM.chatMessages.appendChild(messageDiv);
    
    // Scroll al último mensaje
    DOM.chatMessages.scrollTop = DOM.chatMessages.scrollHeight;
  }

  function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'flex items-start mb-4 typing-indicator';
    
    const typingContent = document.createElement('div');
    typingContent.className = 'bg-blue-100 rounded-lg p-3 mr-4';
    
    const typingText = document.createElement('p');
    typingText.className = 'text-gray-800 typing-animation';
    typingText.textContent = 'Escribiendo';
    
    typingContent.appendChild(typingText);
    typingDiv.appendChild(typingContent);
    DOM.chatMessages.appendChild(typingDiv);
    
    DOM.chatMessages.scrollTop = DOM.chatMessages.scrollHeight;
  }

  function removeTypingIndicator() {
    const indicator = DOM.chatMessages.querySelector('.typing-indicator');
    if (indicator) {
      indicator.remove();
    }
  }

  function generateBotResponse(message) {
    const responses = {
      síntomas: [
        'Los síntomas más comunes del cáncer gástrico incluyen dolor abdominal persistente, pérdida de peso inexplicable, náuseas frecuentes, sensación de llenura temprana y fatiga. Si experimentas estos síntomas de forma constante, es importante consultar a un médico.',
        'Algunos síntomas de alerta incluyen: dolor de estómago que no mejora, vómitos con sangre, heces negras o alquitranadas, dificultad para tragar y pérdida de apetito. Te recomiendo hacer seguimiento médico si presentas alguno.',
        'Es importante recordar que muchos síntomas del cáncer gástrico son similares a otras condiciones digestivas menos graves. Los principales son: dolor abdominal, hinchazón después de comer, acidez persistente y pérdida de peso sin causa aparente.'
      ],
      prevención: [
        'Para prevenir el cáncer gástrico: mantén una dieta rica en frutas y verduras frescas, reduce el consumo de alimentos procesados y ahumados, evita el exceso de sal, no fumes, limita el alcohol y hazte chequeos médicos regulares.',
        'Las principales medidas preventivas incluyen: tratamiento de la infección por H. pylori si está presente, mantener un peso saludable, hacer ejercicio regularmente, comer alimentos ricos en antioxidantes y evitar el consumo excesivo de carnes rojas.',
        'Una buena prevención involucra: dieta mediterránea, rica en pescado y vegetales, evitar alimentos muy salados o en conserva, no fumar, consumir alcohol con moderación y realizar endoscopias preventivas si tienes factores de riesgo.'
      ],
      helicobacter: [
        'Helicobacter pylori es una bacteria que vive en el estómago y puede causar inflamación crónica, úlceras y aumentar el riesgo de cáncer gástrico. Se diagnostica mediante pruebas de sangre, aliento o heces, y se trata con antibióticos.',
        'H. pylori es responsable de aproximadamente el 60% de los casos de cáncer gástrico. La infección se puede tratar efectivamente con una combinación de antibióticos y medicamentos que reducen el ácido estomacal durante 10-14 días.',
        'Es importante tratar H. pylori porque la infección crónica puede llevar a gastritis atrófica y posteriormente a cambios precancerosos. El tratamiento es muy efectivo y reduce significativamente el riesgo de desarrollar cáncer gástrico.'
      ],
      dieta: [
        'Una dieta protectora incluye: abundantes vegetales de hoja verde, frutas cítricas, tomates, ajo, cebolla, pescado rico en omega-3, legumbres y cereales integrales. Limita carnes procesadas, alimentos ahumados y el exceso de sal.',
        'Los alimentos recomendados son: brócoli, repollo, zanahorias, frutas rojas, té verde, pescado azul, aceite de oliva y frutos secos. Evita embutidos, comida muy salada, alimentos en conserva y preparaciones muy condimentadas.',
        'Para una alimentación preventiva consume: 5 porciones de frutas y verduras diarias, granos enteros, proteínas magras como pescado y pollo, productos lácteos bajos en grasa, y mantén una hidratación adecuada con agua pura.'
      ],
      tratamiento: [
        'El tratamiento del cáncer gástrico depende de la etapa e incluye cirugía, quimioterapia, radioterapia y terapias dirigidas. En etapas tempranas, la cirugía puede ser curativa. Es fundamental el diagnóstico y tratamiento oportuno.',
        'Las opciones terapéuticas incluyen: resección endoscópica para lesiones tempranas, gastrectomía parcial o total, quimioterapia neoadyuvante o adyuvante, radioterapia y nuevas terapias inmunológicas según el caso específico.',
        'El manejo es multidisciplinario e involucra: cirujanos oncólogos, oncólogos médicos, radiooncólogos, nutricionistas y especialistas en cuidados paliativos. El plan se personaliza según el estadio, localización y condición general del paciente.'
      ]
    };

    // Buscar palabras clave en el mensaje
    const lowerMessage = message.toLowerCase();
    
    for (const [key, responseArray] of Object.entries(responses)) {
      if (lowerMessage.includes(key) || lowerMessage.includes(key.replace('ó', 'o'))) {
        return responseArray[Math.floor(Math.random() * responseArray.length)];
      }
    }

    // Respuestas generales
    const generalResponses = [
      'Gracias por tu consulta. Como asistente especializado en cáncer gástrico, puedo ayudarte con información sobre síntomas, prevención, factores de riesgo, tratamientos y recomendaciones dietéticas. ¿Hay algún tema específico que te interese?',
      'Estoy aquí para ayudarte con información sobre la prevención y el cuidado relacionado con el cáncer gástrico. Puedes preguntarme sobre síntomas, hábitos saludables, exámenes preventivos o cualquier duda que tengas.',
      'Mi función es brindarte información confiable sobre el cáncer gástrico. Puedo orientarte sobre factores de riesgo, medidas preventivas, síntomas de alerta y cuándo es importante consultar al médico. ¿En qué puedo asistirte específicamente?'
    ];

    return generalResponses[Math.floor(Math.random() * generalResponses.length)];
  }

  function saveChatToHistory(userMessage, botResponse) {
    const timestamp = new Date().toISOString();
    appState.chatHistory.push(
      { message: userMessage, isUser: true, timestamp },
      { message: botResponse, isUser: false, timestamp }
    );
    saveToStorage();
  }

  // Recordatorios
  function handleReminderSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(DOM.reminderForm);
    const reminder = {
      id: Date.now(),
      title: formData.get('title'),
      date: formData.get('date'),
      time: formData.get('time'),
      type: formData.get('type'),
      method: formData.get('method'),
      notes: formData.get('notes'),
      created: new Date().toISOString(),
      active: true
    };
    
    appState.reminders.push(reminder);
    saveToStorage();
    displayReminders();
    DOM.reminderForm.reset();
    
    showNotification('Recordatorio guardado exitosamente', 'success');
  }

  function displayReminders() {
    if (!DOM.remindersList) return;
    
    DOM.remindersList.innerHTML = '';
    
    if (appState.reminders.length === 0) {
      DOM.remindersList.innerHTML = `
        <div class="text-center py-8 reminder-empty-state">
          <i class="fas fa-calendar text-gray-400 text-4xl mb-3"></i>
          <p class="text-gray-500">No tienes recordatorios configurados</p>
          <p class="text-gray-400 text-sm mt-2">Crea uno nuevo usando el formulario de arriba</p>
        </div>
      `;
      return;
    }
    
    const sortedReminders = [...appState.reminders].sort((a, b) => {
      return new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`);
    });
    
    sortedReminders.forEach(reminder => {
      const reminderEl = createReminderElement(reminder);
      DOM.remindersList.appendChild(reminderEl);
    });
  }

  function createReminderElement(reminder) {
    const reminderEl = document.createElement('div');
    reminderEl.className = 'bg-gray-50 rounded-lg p-4 border-l-4 border-blue-500 fade-in';
    
    const reminderDate = new Date(`${reminder.date}T${reminder.time}`);
    const now = new Date();
    const isOverdue = reminderDate < now;
    
    const formattedDate = reminderDate.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    const formattedTime = reminderDate.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit'
    });
    
    const typeIcons = {
      appointment: '<i class="fas fa-user-md text-blue-600 mr-2"></i>',
      medication: '<i class="fas fa-pills text-green-600 mr-2"></i>',
      test: '<i class="fas fa-vial text-purple-600 mr-2"></i>',
      other: '<i class="fas fa-calendar-check text-gray-600 mr-2"></i>'
    };
    
    const typeLabels = {
      appointment: 'Cita médica',
      medication: 'Medicación',
      test: 'Examen médico',
      other: 'Otro'
    };
    
    const methodIcons = {
      email: '<i class="fas fa-envelope text-gray-500 mr-1"></i>',
      sms: '<i class="fas fa-sms text-gray-500 mr-1"></i>',
      app: '<i class="fas fa-bell text-gray-500 mr-1"></i>'
    };
    
    reminderEl.innerHTML = `
      <div class="flex justify-between items-start">
        <div class="flex-1">
          <div class="flex items-center mb-2">
            ${typeIcons[reminder.type] || typeIcons.other}
            <h4 class="font-medium text-lg ${isOverdue ? 'text-red-600' : ''}">${reminder.title}</h4>
            ${isOverdue ? '<span class="ml-2 bg-red-100 text-red-800 text-xs font-semibold px-2 py-1 rounded">Vencido</span>' : ''}
          </div>
          <div class="text-sm text-gray-600 ml-6">
            <p><i class="fas fa-calendar mr-2"></i>${formattedDate} a las ${formattedTime}</p>
            <p class="flex items-center mt-1">${methodIcons[reminder.method]} ${getMethodLabel(reminder.method)}</p>
            <p class="mt-1"><i class="fas fa-tag mr-2"></i>${typeLabels[reminder.type] || 'Otro'}</p>
          </div>
          ${reminder.notes ? `<p class="text-sm text-gray-500 mt-2 ml-6 italic">"${reminder.notes}"</p>` : ''}
        </div>
        <div class="flex items-center space-x-2">
          <button class="text-blue-600 hover:text-blue-800 p-1" onclick="editReminder(${reminder.id})" title="Editar">
            <i class="fas fa-edit"></i>
          </button>
          <button class="text-red-600 hover:text-red-800 p-1" onclick="deleteReminder(${reminder.id})" title="Eliminar">
            <i class="fas fa-trash-alt"></i>
          </button>
        </div>
      </div>
    `;
    
    return reminderEl;
  }

  function getMethodLabel(method) {
    const labels = {
      email: 'Correo electrónico',
      sms: 'SMS',
      app: 'Notificación en la app'
    };
    return labels[method] || method;
  }

  // Funciones globales para los recordatorios
  window.deleteReminder = function(id) {
    if (confirm('¿Estás seguro de que deseas eliminar este recordatorio?')) {
      appState.reminders = appState.reminders.filter(r => r.id !== id);
      saveToStorage();
      displayReminders();
      showNotification('Recordatorio eliminado', 'info');
    }
  };

  window.editReminder = function(id) {
    const reminder = appState.reminders.find(r => r.id === id);
    if (reminder) {
      // Llenar el formulario con los datos del recordatorio
      document.getElementById('reminder-title').value = reminder.title;
      document.getElementById('reminder-date').value = reminder.date;
      document.getElementById('reminder-time').value = reminder.time;
      document.getElementById('reminder-type').value = reminder.type;
      document.getElementById('reminder-method').value = reminder.method;
      document.getElementById('reminder-notes').value = reminder.notes || '';
      
      // Eliminar el recordatorio actual para que se cree uno nuevo
      window.deleteReminder(id);
      
      // Scroll al formulario
      document.getElementById('reminder-form').scrollIntoView({ behavior: 'smooth' });
      showNotification('Recordatorio cargado para edición', 'info');
    }
  };

  function sortReminders() {
    displayReminders();
    showNotification('Recordatorios ordenados por fecha', 'info');
  }

  // Recursos
  function initializeResources() {
    if (appState.resources.length === 0) {
      appState.resources = [
        {
          id: 1,
          title: 'Factores de riesgo del cáncer gástrico',
          summary: 'Este artículo explora los principales factores de riesgo asociados con el desarrollo del cáncer gástrico, incluyendo factores genéticos, ambientales y de estilo de vida.',
          source: 'OMS',
          date: '2024-04-15',
          category: 'prevention',
          url: '#',
          featured: true
        },
        {
          id: 2,
          title: 'Avances en el diagnóstico temprano',
          summary: 'Nuevas técnicas y métodos para la detección temprana del cáncer gástrico que están mejorando las tasas de supervivencia y las opciones de tratamiento.',
          source: 'Instituto Nacional del Cáncer',
          date: '2024-03-03',
          category: 'research',
          url: '#'
        },
        {
          id: 3,
          title: 'Dieta mediterránea y prevención del cáncer',
          summary: 'Investigación reciente sobre cómo la dieta mediterránea puede contribuir a reducir el riesgo de desarrollar varios tipos de cáncer, incluido el gástrico.',
          source: 'Sociedad Americana del Cáncer',
          date: '2024-02-22',
          category: 'diet',
          url: '#'
        },
        {
          id: 4,
          title: 'Relación entre H. pylori y cáncer gástrico',
          summary: 'Un estudio detallado sobre la relación causal entre la infección por Helicobacter pylori y el desarrollo del cáncer gástrico.',
          source: 'Revista Médica Internacional',
          date: '2024-01-10',
          category: 'research',
          url: '#'
        },
        {
          id: 5,
          title: 'Nuevos tratamientos inmunoterapéuticos',
          summary: 'Últimos avances en inmunoterapia para el tratamiento del cáncer gástrico avanzado y sus resultados prometedores en ensayos clínicos.',
          source: 'Centro de Investigación Oncológica',
          date: '2024-01-05',
          category: 'treatment',
          url: '#'
        }
      ];
      saveToStorage();
    }
  }

  function displayResources(filter = 'all') {
    if (!DOM.resourcesContainer) return;
    
    DOM.resourcesContainer.innerHTML = '';
    
    let filteredResources = appState.resources;
    if (filter !== 'all') {
      filteredResources = appState.resources.filter(r => r.category === filter);
    }
    
    if (filteredResources.length === 0) {
      DOM.resourcesContainer.innerHTML = `
        <div class="col-span-full text-center py-8">
          <i class="fas fa-search text-gray-400 text-4xl mb-3"></i>
          <p class="text-gray-500">No se encontraron recursos para este filtro</p>
        </div>
      `;
      return;
    }
    
    filteredResources.forEach(resource => {
      const resourceEl = createResourceElement(resource);
      DOM.resourcesContainer.appendChild(resourceEl);
    });
  }

  function createResourceElement(resource) {
    const resourceEl = document.createElement('div');
    resourceEl.className = `bg-white rounded-xl shadow-md p-6 border-l-4 ${getCategoryColor(resource.category)} card-hover fade-in`;
    
    const formattedDate = new Date(resource.date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    resourceEl.innerHTML = `
      <div class="flex justify-between items-start mb-4">
        <h3 class="font-semibold text-lg flex-1 pr-4">${resource.title}</h3>
        <div class="flex items-center space-x-2">
          <span class="bg-${getCategoryBadgeColor(resource.category)}-100 text-${getCategoryBadgeColor(resource.category)}-800 text-xs font-semibold px-2.5 py-0.5 rounded">${resource.source}</span>
          ${resource.featured ? '<span class="bg-yellow-100 text-yellow-800 text-xs font-semibold px-2 py-0.5 rounded"><i class="fas fa-star mr-1"></i>Destacado</span>' : ''}
        </div>
      </div>
      <p class="text-gray-600 mb-4">${resource.summary}</p>
      <div class="flex justify-between items-center">
        <div class="flex items-center space-x-4">
          <span class="text-sm text-gray-500"><i class="fas fa-calendar mr-1"></i>${formattedDate}</span>
          <span class="text-sm text-gray-500"><i class="fas fa-tag mr-1"></i>${getCategoryLabel(resource.category)}</span>
        </div>
        <div class="flex items-center space-x-2">
          <button class="text-blue-600 hover:underline text-sm" onclick="summarizeResource(${resource.id})">
            <i class="fas fa-file-alt mr-1"></i>Resumir
          </button>
          <a href="${resource.url}" class="text-blue-600 hover:underline text-sm" target="_blank">
            Leer más <i class="fas fa-external-link-alt ml-1"></i>
          </a>
        </div>
      </div>
    `;
    
    return resourceEl;
  }

  function getCategoryColor(category) {
    const colors = {
      prevention: 'border-green-500',
      research: 'border-blue-500',
      treatment: 'border-red-500',
      diet: 'border-purple-500'
    };
    return colors[category] || 'border-gray-500';
  }

  function getCategoryBadgeColor(category) {
    const colors = {
      prevention: 'green',
      research: 'blue',
      treatment: 'red',
      diet: 'purple'
    };
    return colors[category] || 'gray';
  }

  function getCategoryLabel(category) {
    const labels = {
      prevention: 'Prevención',
      research: 'Investigación',
      treatment: 'Tratamiento',
      diet: 'Dieta'
    };
    return labels[category] || category;
  }

  function handleResourceFilter(button) {
    // Actualizar estado visual de filtros
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.classList.remove('active', 'bg-blue-100', 'text-blue-700');
      btn.classList.add('bg-gray-100', 'text-gray-700');
    });
    
    button.classList.remove('bg-gray-100', 'text-gray-700');
    button.classList.add('active', 'bg-blue-100', 'text-blue-700');
    
    const filter = button.getAttribute('data-filter');
    displayResources(filter);
  }

  function refreshResources() {
    const button = document.getElementById('refresh-resources');
    const originalContent = button.innerHTML;
    
    button.innerHTML = '<span class="inline-block w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-2"></span>
    document.addEventListener('DOMContentLoaded', function() {
  // Estado de la aplicación
  const appState = {
    currentSection: 'inicio',
    resources: [],
    reminders: [],
    chatHistory: [],
    summaryHistory: [],
    quizScore: 0,
    userPreferences: {}
  };

  // Referencias a elementos DOM
  const DOM = {
    mobileMenuButton: document.getElementById('mobile-menu-button'),
    mobileMenu: document.getElementById('mobile-menu'),
    sections: {
      inicio: document.getElementById('inicio'),
      prevencion: document.getElementById('prevencion'),
      recursos: document.getElementById('recursos'),
      recordatorios: document.getElementById('recordatorios'),
      historial: document.getElementById('historial')
    },
    navLinks: document.querySelectorAll('.nav-link'),
    mobileNavLinks: document.querySelectorAll('.mobile-nav-link'),
    chatbotToggle: document.getElementById('chatbot-toggle'),
    chatbotWindow: document.getElementById('chatbot-window'),
    closeChat: document.getElementById('close-chat'),
    openChatBtn: document.getElementById('open-chat-btn'),
    chatForm: document.getElementById('chat-form'),
    chatInput: document.getElementById('chat-input'),
    chatMessages: document.getElementById('chat-messages'),
    reminderForm: document.getElementById('reminder-form'),
    remindersList: document.getElementById('reminders-list'),
    resourcesContainer: document.getElementById('resources-container'),
    notificationsContainer: document.getElementById('notifications-container'),
    modalContainer: document.getElementById('modal-container')
  };

  // Inicialización
  init();

  function init() {
    loadFromStorage();
    showSection('inicio');
    setupEventListeners();
    initializeResources();
    displayReminders();
    setupDateValidation();
  }

  // Configurar event listeners
  function setupEventListeners() {
    // Navegación
    DOM.mobileMenuButton.addEventListener('click', toggleMobileMenu);
    
    DOM.navLinks.forEach(link => {
      link.addEventListener('click', (e) => handleNavigation(e, link));
    });
    
    DOM.mobileNavLinks.forEach(link => {
      link.addEventListener('click', (e) => handleNavigation(e, link));
    });

    // Botones de navegación dinámicos
    document.addEventListener('click', function(e) {
      if (e.target.classList.contains('nav-btn')) {
        const section = e.target.getAttribute('data-section');
        showSection(section);
      }
    });

    // Chatbot
    DOM.chatbotToggle.addEventListener('click', toggleChatbot);
    DOM.closeChat.addEventListener('click', closeChatbot);
    DOM.openChatBtn.addEventListener('click', openChatbot);
    DOM.chatForm.addEventListener('submit', handleChatSubmit);

    // Recordatorios
    DOM.reminderForm.addEventListener('submit', handleReminderSubmit);

    // Botones informativos
    document.addEventListener('click', function(e) {
      if (e.target.classList.contains('info-btn') || e.target.closest('.info-btn')) {
        const button = e.target.classList.contains('info-btn') ? e.target : e.target.closest('.info-btn');
        const infoType = button.getAttribute('data-info');
        showInfoModal(infoType);
      }
    });

    // Quiz de prevención
    const quizBtn = document.getElementById('prevention-quiz-btn');
    if (quizBtn) {
      quizBtn.addEventListener('click', startPreventionQuiz);
    }

    // Recursos
    const refreshBtn = document.getElementById('refresh-resources');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', refreshResources);
    }

    const addResourceBtn = document.getElementById('add-resource-btn');
    if (addResourceBtn) {
      addResourceBtn.addEventListener('click', showAddResourceModal);
    }

    // Filtros de recursos
    document.addEventListener('click', function(e) {
      if (e.target.classList.contains('filter-btn')) {
        handleResourceFilter(e.target);
      }
    });

    // Historial
    const clearChatBtn = document.getElementById('clear-chat-history');
    const clearSummaryBtn = document.getElementById('clear-summary-history');
    
    if (clearChatBtn) {
      clearChatBtn.addEventListener('click', () => clearHistory('chat'));
    }
    
    if (clearSummaryBtn) {
      clearSummaryBtn.addEventListener('click', () => clearHistory('summary'));
    }

    // Ordenar recordatorios
    const sortBtn = document.getElementById('sort-reminders');
    if (sortBtn) {
      sortBtn.addEventListener('click', sortReminders);
    }

    // Cerrar modal al hacer click fuera
    document.addEventListener('click', function(e) {
      if (e.target.classList.contains('modal-overlay')) {
        closeModal();
      }
    });
  }

  // Navegación
  function handleNavigation(e, link) {
    e.preventDefault();
    const sectionId = link.getAttribute('data-section');
    showSection(sectionId);
    
    if (DOM.mobileMenu) {
      DOM.mobileMenu.classList.add('hidden');
    }
  }

  function showSection(sectionId) {
    // Ocultar todas las secciones
    Object.values(DOM.sections).forEach(section => {
      if (section) section.classList.add('hidden');
    });
    
    // Mostrar la sección seleccionada
    if (DOM.sections[sectionId]) {
      DOM.sections[sectionId].classList.remove('hidden');
      DOM.sections[sectionId].classList.add('fade-in');
    }
    
    // Actualizar navegación
    updateNavigation(sectionId);
    appState.currentSection = sectionId;

    // Cargar contenido específico de la sección
    switch(sectionId) {
      case 'historial':
        displayChatHistory();
        displaySummaryHistory();
        break;
      case 'recursos':
        displayResources();
        break;
    }
  }

  function updateNavigation(activeSection) {
    DOM.navLinks.forEach(link => {
      const section = link.getAttribute('data-section');
      if (section === activeSection) {
        link.classList.add('border-blue-500', 'text-gray-900');
        link.classList.remove('border-transparent', 'text-gray-500');
      } else {
        link.classList.remove('border-blue-500', 'text-gray-900');
        link.classList.add('border-transparent', 'text-gray-500');
      }
    });
  }

  function toggleMobileMenu() {
    DOM.mobileMenu.classList.toggle('hidden');
  }

  // Chatbot
  function toggleChatbot() {
    DOM.chatbotWindow.classList.toggle('hidden');
    if (!DOM.chatbotWindow.classList.contains('hidden')) {
      DOM.chatInput.focus();
    }
  }

  function openChatbot() {
    DOM.chatbotWindow.classList.remove('hidden');
    DOM.chatInput.focus();
  }

  function closeChatbot() {
    DOM.chatbotWindow.classList.add('hidden');
  }

  function handleChatSubmit(e) {
    e.preventDefault();
    const message = DOM.chatInput.value.trim();
    
    if (message) {
      addChatMessage(message, true);
      DOM.chatInput.value = '';
      
      // Simular respuesta del bot
      showTypingIndicator();
      
      setTimeout(() => {
        removeTypingIndicator();
        const response = generateBotResponse(message);
        addChatMessage(response, false);
        saveChatToHistory(message, response);
      }, Math.random() * 2000 + 1000); // Respuesta aleatoria entre 1-3 segundos
    }
  }

  function addChatMessage(message, isUser) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `flex items-start mb-4 ${isUser ? 'justify-end' : ''}`;
    
    const messageContent = document.createElement('div');
    messageContent.className = isUser 
      ? 'bg-blue-600 text-white rounded-lg p-3 max-w-[80%] ml-4'
      : 'bg-blue-100 rounded-lg p-3 max-w-[80%] mr-4';
    
    const messageText = document.createElement('p');
    messageText.className = isUser ? 'text-white' : 'text-gray-800';
    messageText.textContent = message;
    
    messageContent.appendChild(messageText);
    messageDiv.appendChild(messageContent);
    DOM.chatMessages.appendChild(messageDiv);
    
    // Scroll al último mensaje
    DOM.chatMessages.scrollTop = DOM.chatMessages.scrollHeight;
  }

  function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'flex items-start mb-4 typing-indicator';
    
    const typingContent = document.createElement('div');
    typingContent.className = 'bg-blue-100 rounded-lg p-3 mr-4';
    
    const typingText = document.createElement('p');
    typingText.className = 'text-gray-800 typing-animation';
    typingText.textContent = 'Escribiendo';
    
    typingContent.appendChild(typingText);
    typingDiv.appendChild(typingContent);
    DOM.chatMessages.appendChild(typingDiv);
    
    DOM.chatMessages.scrollTop = DOM.chatMessages.scrollHeight;
  }

  function removeTypingIndicator() {
    const indicator = DOM.chatMessages.querySelector('.typing-indicator');
    if (indicator) {
      indicator.remove();
    }
  }

  function generateBotResponse(message) {
    const responses = {
      síntomas: [
        'Los síntomas más comunes del cáncer gástrico incluyen dolor abdominal persistente, pérdida de peso inexplicable, náuseas frecuentes, sensación de llenura temprana y fatiga. Si experimentas estos síntomas de forma constante, es importante consultar a un médico.',
        'Algunos síntomas de alerta incluyen: dolor de estómago que no mejora, vómitos con sangre, heces negras o alquitranadas, dificultad para tragar y pérdida de apetito. Te recomiendo hacer seguimiento médico si presentas alguno.',
        'Es importante recordar que muchos síntomas del cáncer gástrico son similares a otras condiciones digestivas menos graves. Los principales son: dolor abdominal, hinchazón después de comer, acidez persistente y pérdida de peso sin causa aparente.'
      ],
      prevención: [
        'Para prevenir el cáncer gástrico: mantén una dieta rica en frutas y verduras frescas, reduce el consumo de alimentos procesados y ahumados, evita el exceso de sal, no fumes, limita el alcohol y hazte chequeos médicos regulares.',
        'Las principales medidas preventivas incluyen: tratamiento de la infección por H. pylori si está presente, mantener un peso saludable, hacer ejercicio regularmente, comer alimentos ricos en antioxidantes y evitar el consumo excesivo de carnes rojas.',
        'Una buena prevención involucra: dieta mediterránea, rica en pescado y vegetales, evitar alimentos muy salados o en conserva, no fumar, consumir alcohol con moderación y realizar endoscopias preventivas si tienes factores de riesgo.'
      ],
      helicobacter: [
        'Helicobacter pylori es una bacteria que vive en el estómago y puede causar inflamación crónica, úlceras y aumentar el riesgo de cáncer gástrico. Se diagnostica mediante pruebas de sangre, aliento o heces, y se trata con antibióticos.',
        'H. pylori es responsable de aproximadamente el 60% de los casos de cáncer gástrico. La infección se puede tratar efectivamente con una combinación de antibióticos y medicamentos que reducen el ácido estomacal durante 10-14 días.',
        'Es importante tratar H. pylori porque la infección crónica puede llevar a gastritis atrófica y posteriormente a cambios precancerosos. El tratamiento es muy efectivo y reduce significativamente el riesgo de desarrollar cáncer gástrico.'
      ],
      dieta: [
        'Una dieta protectora incluye: abundantes vegetales de hoja verde, frutas cítricas, tomates, ajo, cebolla, pescado rico en omega-3, legumbres y cereales integrales. Limita carnes procesadas, alimentos ahumados y el exceso de sal.',
        'Los alimentos recomendados son: brócoli, repollo, zanahorias, frutas rojas, té verde, pescado azul, aceite de oliva y frutos secos. Evita embutidos, comida muy salada, alimentos en conserva y preparaciones muy condimentadas.',
        'Para una alimentación preventiva consume: 5 porciones de frutas y verduras diarias, granos enteros, proteínas magras como pescado y pollo, productos lácteos bajos en grasa, y mantén una hidratación adecuada con agua pura.'
      ],
      tratamiento: [
        'El tratamiento del cáncer gástrico depende de la etapa e incluye cirugía, quimioterapia, radioterapia y terapias dirigidas. En etapas tempranas, la cirugía puede ser curativa. Es fundamental el diagnóstico y tratamiento oportuno.',
        'Las opciones terapéuticas incluyen: resección endoscópica para lesiones tempranas, gastrectomía parcial o total, quimioterapia neoadyuvante o adyuvante, radioterapia y nuevas terapias inmunológicas según el caso específico.',
        'El manejo es multidisciplinario e involucra: cirujanos oncólogos, oncólogos médicos, radiooncólogos, nutricionistas y especialistas en cuidados paliativos. El plan se personaliza según el estadio, localización y condición general del paciente.'
      ]
    };

    // Buscar palabras clave en el mensaje
    const lowerMessage = message.toLowerCase();
    
    for (const [key, responseArray] of Object.entries(responses)) {
      if (lowerMessage.includes(key) || lowerMessage.includes(key.replace('ó', 'o'))) {
        return responseArray[Math.floor(Math.random() * responseArray.length)];
      }
    }

    // Respuestas generales
    const generalResponses = [
      'Gracias por tu consulta. Como asistente especializado en cáncer gástrico, puedo ayudarte con información sobre síntomas, prevención, factores de riesgo, tratamientos y recomendaciones dietéticas. ¿Hay algún tema específico que te interese?',
      'Estoy aquí para ayudarte con información sobre la prevención y el cuidado relacionado con el cáncer gástrico. Puedes preguntarme sobre síntomas, hábitos saludables, exámenes preventivos o cualquier duda que tengas.',
      'Mi función es brindarte información confiable sobre el cáncer gástrico. Puedo orientarte sobre factores de riesgo, medidas preventivas, síntomas de alerta y cuándo es importante consultar al médico. ¿En qué puedo asistirte específicamente?'
    ];

    return generalResponses[Math.floor(Math.random() * generalResponses.length)];
  }

  function saveChatToHistory(userMessage, botResponse) {
    const timestamp = new Date().toISOString();
    appState.chatHistory.push(
      { message: userMessage, isUser: true, timestamp },
      { message: botResponse, isUser: false, timestamp }
    );
    saveToStorage();
  }

  // Recordatorios
  function handleReminderSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(DOM.reminderForm);
    const reminder = {
      id: Date.now(),
      title: formData.get('title'),
      date: formData.get('date'),
      time: formData.get('time'),
      type: formData.get('type'),
      method: formData.get('method'),
      notes: formData.get('notes'),
      created: new Date().toISOString(),
      active: true
    };
    
    appState.reminders.push(reminder);
    saveToStorage();
    displayReminders();
    DOM.reminderForm.reset();
    
    showNotification('Recordatorio guardado exitosamente', 'success');
  }

  function displayReminders() {
    if (!DOM.remindersList) return;
    
    DOM.remindersList.innerHTML = '';
    
    if (appState.reminders.length === 0) {
      DOM.remindersList.innerHTML = `
        <div class="text-center py-8 reminder-empty-state">
          <i class="fas fa-calendar text-gray-400 text-4xl mb-3"></i>
          <p class="text-gray-500">No tienes recordatorios configurados</p>
          <p class="text-gray-400 text-sm mt-2">Crea uno nuevo usando el formulario de arriba</p>
        </div>
      `;
      return;
    }
    
    const sortedReminders = [...appState.reminders].sort((a, b) => {
      return new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`);
    });
    
    sortedReminders.forEach(reminder => {
      const reminderEl = createReminderElement(reminder);
      DOM.remindersList.appendChild(reminderEl);
    });
  }

  function createReminderElement(reminder) {
    const reminderEl = document.createElement('div');
    reminderEl.className = 'bg-gray-50 rounded-lg p-4 border-l-4 border-blue-500 fade-in';
    
    const reminderDate = new Date(`${reminder.date}T${reminder.time}`);
    const now = new Date();
    const isOverdue = reminderDate < now;
    
    const formattedDate = reminderDate.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    const formattedTime = reminderDate.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit'
    });
    
    const typeIcons = {
      appointment: '<i class="fas fa-user-md text-blue-600 mr-2"></i>',
      medication: '<i class="fas fa-pills text-green-600 mr-2"></i>',
      test: '<i class="fas fa-vial text-purple-600 mr-2"></i>',
      other: '<i class="fas fa-calendar-check text-gray-600 mr-2"></i>'
    };
    
    const typeLabels = {
      appointment: 'Cita médica',
      medication: 'Medicación',
      test: 'Examen médico',
      other: 'Otro'
    };
    
    const methodIcons = {
      email: '<i class="fas fa-envelope text-gray-500 mr-1"></i>',
      sms: '<i class="fas fa-sms text-gray-500 mr-1"></i>',
      app: '<i class="fas fa-bell text-gray-500 mr-1"></i>'
    };
    
    reminderEl.innerHTML = `
      <div class="flex justify-between items-start">
        <div class="flex-1">
          <div class="flex items-center mb-2">
            ${typeIcons[reminder.type] || typeIcons.other}
            <h4 class="font-medium text-lg ${isOverdue ? 'text-red-600' : ''}">${reminder.title}</h4>
            ${isOverdue ? '<span class="ml-2 bg-red-100 text-red-800 text-xs font-semibold px-2 py-1 rounded">Vencido</span>' : ''}
          </div>
          <div class="text-sm text-gray-600 ml-6">
            <p><i class="fas fa-calendar mr-2"></i>${formattedDate} a las ${formattedTime}</p>
            <p class="flex items-center mt-1">${methodIcons[reminder.method]} ${getMethodLabel(reminder.method)}</p>
            <p class="mt-1"><i class="fas fa-tag mr-2"></i>${typeLabels[reminder.type] || 'Otro'}</p>
          </div>
          ${reminder.notes ? `<p class="text-sm text-gray-500 mt-2 ml-6 italic">"${reminder.notes}"</p>` : ''}
        </div>
        <div class="flex items-center space-x-2">
          <button class="text-blue-600 hover:text-blue-800 p-1" onclick="editReminder(${reminder.id})" title="Editar">
            <i class="fas fa-edit"></i>
          </button>
          <button class="text-red-600 hover:text-red-800 p-1" onclick="deleteReminder(${reminder.id})" title="Eliminar">
            <i class="fas fa-trash-alt"></i>
          </button>
        </div>
      </div>
    `;
    
    return reminderEl;
  }

  function getMethodLabel(method) {
    const labels = {
      email: 'Correo electrónico',
      sms: 'SMS',
      app: 'Notificación en la app'
    };
    return labels[method] || method;
  }

  // Funciones globales para los recordatorios
  window.deleteReminder = function(id) {
    if (confirm('¿Estás seguro de que deseas eliminar este recordatorio?')) {
      appState.reminders = appState.reminders.filter(r => r.id !== id);
      saveToStorage();
      displayReminders();
      showNotification('Recordatorio eliminado', 'info');
    }
  };

  window.editReminder = function(id) {
    const reminder = appState.reminders.find(r => r.id === id);
    if (reminder) {
      // Llenar el formulario con los datos del recordatorio
      document.getElementById('reminder-title').value = reminder.title;
      document.getElementById('reminder-date').value = reminder.date;
      document.getElementById('reminder-time').value = reminder.time;
      document.getElementById('reminder-type').value = reminder.type;
      document.getElementById('reminder-method').value = reminder.method;
      document.getElementById('reminder-notes').value = reminder.notes || '';
      
      // Eliminar el recordatorio actual para que se cree uno nuevo
      window.deleteReminder(id);
      
      // Scroll al formulario
      document.getElementById('reminder-form').scrollIntoView({ behavior: 'smooth' });
      showNotification('Recordatorio cargado para edición', 'info');
    }
  };

  function sortReminders() {
    displayReminders();
    showNotification('Recordatorios ordenados por fecha', 'info');
  }

  // Recursos
  function initializeResources() {
    if (appState.resources.length === 0) {
      appState.resources = [
        {
          id: 1,
          title: 'Factores de riesgo del cáncer gástrico',
          summary: 'Este artículo explora los principales factores de riesgo asociados con el desarrollo del cáncer gástrico, incluyendo factores genéticos, ambientales y de estilo de vida.',
          source: 'OMS',
          date: '2024-04-15',
          category: 'prevention',
          url: '#',
          featured: true
        },
        {
          id: 2,
          title: 'Avances en el diagnóstico temprano',
          summary: 'Nuevas técnicas y métodos para la detección temprana del cáncer gástrico que están mejorando las tasas de supervivencia y las opciones de tratamiento.',
          source: 'Instituto Nacional del Cáncer',
          date: '2024-03-03',
          category: 'research',
          url: '#'
        },
        {
          id: 3,
          title: 'Dieta mediterránea y prevención del cáncer',
          summary: 'Investigación reciente sobre cómo la dieta mediterránea puede contribuir a reducir el riesgo de desarrollar varios tipos de cáncer, incluido el gástrico.',
          source: 'Sociedad Americana del Cáncer',
          date: '2024-02-22',
          category: 'diet',
          url: '#'
        },
        {
          id: 4,
          title: 'Relación entre H. pylori y cáncer gástrico',
          summary: 'Un estudio detallado sobre la relación causal entre la infección por Helicobacter pylori y el desarrollo del cáncer gástrico.',
          source: 'Revista Médica Internacional',
          date: '2024-01-10',
          category: 'research',
          url: '#'
        },
        {
          id: 5,
          title: 'Nuevos tratamientos inmunoterapéuticos',
          summary: 'Últimos avances en inmunoterapia para el tratamiento del cáncer gástrico avanzado y sus resultados prometedores en ensayos clínicos.',
          source: 'Centro de Investigación Oncológica',
          date: '2024-01-05',
          category: 'treatment',
          url: '#'
        }
      ];
      saveToStorage();
    }
  }

  function displayResources(filter = 'all') {
    if (!DOM.resourcesContainer) return;
    
    DOM.resourcesContainer.innerHTML = '';
    
    let filteredResources = appState.resources;
    if (filter !== 'all') {
      filteredResources = appState.resources.filter(r => r.category === filter);
    }
    
    if (filteredResources.length === 0) {
      DOM.resourcesContainer.innerHTML = `
        <div class="col-span-full text-center py-8">
          <i class="fas fa-search text-gray-400 text-4xl mb-3"></i>
          <p class="text-gray-500">No se encontraron recursos para este filtro</p>
        </div>
      `;
      return;
    }
    
    filteredResources.forEach(resource => {
      const resourceEl = createResourceElement(resource);
      DOM.resourcesContainer.appendChild(resourceEl);
    });
  }

  function createResourceElement(resource) {
    const resourceEl = document.createElement('div');
    resourceEl.className = `bg-white rounded-xl shadow-md p-6 border-l-4 ${getCategoryColor(resource.category)} card-hover fade-in`;
    
    const formattedDate = new Date(resource.date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    resourceEl.innerHTML = `
      <div class="flex justify-between items-start mb-4">
        <h3 class="font-semibold text-lg flex-1 pr-4">${resource.title}</h3>
        <div class="flex items-center space-x-2">
          <span class="bg-${getCategoryBadgeColor(resource.category)}-100 text-${getCategoryBadgeColor(resource.category)}-800 text-xs font-semibold px-2.5 py-0.5 rounded">${resource.source}</span>
          ${resource.featured ? '<span class="bg-yellow-100 text-yellow-800 text-xs font-semibold px-2 py-0.5 rounded"><i class="fas fa-star mr-1"></i>Destacado</span>' : ''}
        </div>
      </div>
      <p class="text-gray-600 mb-4">${resource.summary}</p>
      <div class="flex justify-between items-center">
        <div class="flex items-center space-x-4">
          <span class="text-sm text-gray-500"><i class="fas fa-calendar mr-1"></i>${formattedDate}</span>
          <span class="text-sm text-gray-500"><i class="fas fa-tag mr-1"></i>${getCategoryLabel(resource.category)}</span>
        </div>
        <div class="flex items-center space-x-2">
          <button class="text-blue-600 hover:underline text-sm" onclick="summarizeResource(${resource.id})">
            <i class="fas fa-file-alt mr-1"></i>Resumir
          </button>
          <a href="${resource.url}" class="text-blue-600 hover:underline text-sm" target="_blank">
            Leer más <i class="fas fa-external-link-alt ml-1"></i>
          </a>
        </div>
      </div>
    `;
    
    return resourceEl;
  }

  function getCategoryColor(category) {
    const colors = {
      prevention: 'border-green-500',
      research: 'border-blue-500',
      treatment: 'border-red-500',
      diet: 'border-purple-500'
    };
    return colors[category] || 'border-gray-500';
  }

  function getCategoryBadgeColor(category) {
    const colors = {
      prevention: 'green',
      research: 'blue',
      treatment: 'red',
      diet: 'purple'
    };
    return colors[category] || 'gray';
  }

  function getCategoryLabel(category) {
    const labels = {
      prevention: 'Prevención',
      research: 'Investigación',
      treatment: 'Tratamiento',
      diet: 'Dieta'
    };
    return labels[category] || category;
  }

  function handleResourceFilter(button) {
    // Actualizar estado visual de filtros
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.classList.remove('active', 'bg-blue-100', 'text-blue-700');
      btn.classList.add('bg-gray-100', 'text-gray-700');
    });
    
    button.classList.remove('bg-gray-100', 'text-gray-700');
    button.classList.add('active', 'bg-blue-100', 'text-blue-700');
    
    const filter = button.getAttribute('data-filter');
    displayResources(filter);
  }

  function refreshResources() {
    const button = document.getElementById('refresh-resources');
    const originalContent = button.innerHTML;
    
    button.innerHTML = '<span class="inline-block w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-2"></span>