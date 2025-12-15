// Función global para obtener el saldo (retorna 0 si no existe)
function getBalance() {
  return parseFloat(localStorage.getItem('walletBalance')) || 0;
}

// Función global para actualizar y guardar el saldo
function updateBalance(newBalance) {
  localStorage.setItem('walletBalance', newBalance.toFixed(2));
}

// Función global para obtener las transacciones (retorna un array vacío si no existe)
function getTransactions() {
  const transactions = localStorage.getItem('walletTransactions');
  return transactions ? JSON.parse(transactions) : [];
}

// Función global para agregar una nueva transacción
function addTransaction(type, amount, detail, date = new Date().toISOString()) {
  const transactions = getTransactions();
  const newTransaction = {
    id: transactions.length + 1,
    type: type, // 'deposit', 'transfer_sent', 'transfer_received'
    amount: amount,
    detail: detail,
    date: date
  };
  transactions.unshift(newTransaction); // Agregar al inicio para que el último movimiento esté arriba
  localStorage.setItem('walletTransactions', JSON.stringify(transactions));
}

// Función para mostrar una alerta de Bootstrap de forma dinámica
function showBootstrapAlert(containerSelector, message, type = 'success') {
  const alertHtml = `
    <div class="alert alert-${type} alert-dismissible fade show" role="alert">
      ${message}
      <button type="button" class="close" data-dismiss="alert" aria-label="Close">
        <span aria-hidden="true">&times;</span>
      </button>
    </div>
  `;
  $(containerSelector).html(alertHtml).show();
}

// --- Lógica del Documento lista (DOM Ready) ---
$(document).ready(function() {

  // =================================================================
  // 🔑 LÓGICA DE LOGIN (index.html)
  // =================================================================
  if ($('#loginForm').length) {
    $('#loginForm').submit(function(event) {
      event.preventDefault(); // Detener el envío del formulario
      const username = $('#username').val(); // Usando selector de jQuery
      const password = $('#password').val(); // Usando selector de jQuery

      // Credenciales fijas para la demo: admin / 12345
      if (username === 'admin' && password === '12345') {
        // Alerta de éxito con Bootstrap
        showBootstrapAlert('#alert-container', 'Inicio de sesión exitoso. Redirigiendo...', 'success');
        // Redirigir a la pantalla del menú principal
        setTimeout(function() {
          window.location.href = 'menu.html';
        }, 1000);
      } else {
        // Alerta de error con Bootstrap
        showBootstrapAlert('#alert-container', 'Usuario o contraseña inválido. Inténtalo de nuevo.', 'danger');
      }
    });
  }

  // =================================================================
  // 🏠 LÓGICA DEL MENÚ PRINCIPAL (menu.html)
  // =================================================================
  if ($('#menuContainer').length) {
    // Mostrar el saldo actual
    $('#currentBalance').text(getBalance().toFixed(2));

    // Función para manejar la redirección de los botones
    function handleMenuRedirect(screenName, fileName) {
      $('#redirectAlert').remove(); // Remover alerta anterior
      const alertHtml = `<div id="redirectAlert" class="alert alert-info mt-3" role="alert">
                           Redirigiendo a **${screenName}**...
                         </div>`;
      $('#menuContainer').append(alertHtml);
      setTimeout(function() {
        window.location.href = fileName;
      }, 1000);
    }

    // Agregar eventos a los botones
    $('#depositBtn').click(function() {
      handleMenuRedirect('Depósito', 'deposit.html');
    });

    $('#sendMoneyBtn').click(function() {
      handleMenuRedirect('Enviar Dinero', 'sendmoney.html');
    });

    $('#transactionsBtn').click(function() {
      handleMenuRedirect('Últimos Movimientos', 'transactions.html');
    });
  }

  // =================================================================
  // 💰 LÓGICA DE DEPÓSITO (deposit.html)
  // =================================================================
  if ($('#depositForm').length) {
    // 1. Mostrar el saldo actual al cargar la página
    $('#currentBalanceDisplay').text(getBalance().toFixed(2));

    $('#depositForm').submit(function(event) {
      event.preventDefault();
      const amount = parseFloat($('#amount').val());

      // Validación
      if (isNaN(amount) || amount <= 0) {
        showBootstrapAlert('#alert-container', 'Monto inválido. Por favor ingrese un número positivo.', 'danger');
        return;
      }

      // Lógica de depósito
      let currentBalance = getBalance();
      currentBalance += amount;
      updateBalance(currentBalance); // Guardar nuevo saldo
      addTransaction('deposit', amount, 'Depósito en efectivo/bancario'); // Guardar transacción

      // Actualizar el saldo visible
      $('#currentBalanceDisplay').text(currentBalance.toFixed(2));

      // 2. Agregar leyenda con el monto depositado
      $('#depositLegend').text(`Monto depositado: $${amount.toFixed(2)}`).show();

      // 3. Mostrar mensaje de éxito con Bootstrap
      showBootstrapAlert('#alert-container', `¡Depósito de $${amount.toFixed(2)} realizado con éxito! Redirigiendo...`, 'success');

      // 4. Redirigir al menú después de 2 segundos
      setTimeout(function() {
        window.location.href = 'menu.html';
      }, 2000);
    });
  }

  // =================================================================
  // 💸 LÓGICA DE ENVIAR DINERO (sendmoney.html)
  // =================================================================
  if ($('#sendMoneyContainer').length) {

    // Lista de contactos ficticia para la demo
    let contacts = [{
      id: 1,
      name: 'Juan Pérez',
      alias: 'juanp.billetera',
      cbu: '0001234567890123456789'
    }, {
      id: 2,
      name: 'Ana García',
      alias: 'anita.wallet',
      cbu: '0009876543210987654321'
    }, {
      id: 3,
      name: 'Carlos Ruiz',
      alias: 'carlos.ruiz.pay',
      cbu: '0001122334455667788990'
    }, ];

    let selectedContactId = null;

    // Función para renderizar la lista de contactos
    function renderContactList(filteredContacts = contacts) {
      const $list = $('#contactList');
      $list.empty();
      if (filteredContacts.length === 0) {
        $list.append('<li class="list-group-item">No se encontraron contactos.</li>');
        $('#sendMoneyContainer button[type="submit"]').hide(); // Ocultar el botón si no hay contactos
        return;
      }
      filteredContacts.forEach(contact => {
        const isActive = contact.id === selectedContactId ? 'active' : '';
        const $li = $(`<li class="list-group-item list-group-item-action ${isActive}" data-id="${contact.id}">
                         <strong>${contact.name}</strong> (@${contact.alias})<br>
                         <small>CBU: ${contact.cbu}</small>
                       </li>`);
        $li.click(function() {
          $('#contactList .list-group-item').removeClass('active');
          $(this).addClass('active');
          selectedContactId = contact.id;
          $('#sendMoneyForm').show(); // 5. Mostrar el botón "Enviar dinero" y el formulario
          $('#sendMoneyContainer button[type="submit"]').show();
        });
        $list.append($li);
      });
      // 5. Mostrar/Ocultar el formulario de envío basado en si ya hay un contacto seleccionado
      if (selectedContactId) {
        $('#sendMoneyForm').show();
        $('#sendMoneyContainer button[type="submit"]').show();
      } else {
        $('#sendMoneyForm').hide();
        $('#sendMoneyContainer button[type="submit"]').hide();
      }
    }

    renderContactList(); // Cargar la lista inicial

    // 1. Mostrar y ocultar el formulario para agregar nuevos contactos
    $('#addContactBtn').click(function() {
      $('#newContactFormContainer').slideDown();
      $(this).hide();
    });

    $('#cancelNewContactBtn').click(function() {
      $('#newContactFormContainer').slideUp();
      $('#newContactForm')[0].reset(); // Limpiar formulario
      $('#addContactBtn').show();
      showBootstrapAlert('#newContactAlert', '', 'success'); // Limpiar alerta
    });

    // 2. Validar el formulario para agregar nuevos contactos
    $('#newContactForm').submit(function(event) {
      event.preventDefault();
      const name = $('#newContactName').val().trim();
      const alias = $('#newContactAlias').val().trim();
      const cbu = $('#newContactCBU').val().trim();

      if (!name || !alias || !cbu) {
        showBootstrapAlert('#newContactAlert', 'Todos los campos son obligatorios.', 'danger');
        return;
      }

      // Validación simple de CBU (22 dígitos)
      if (!/^\d{22}$/.test(cbu)) {
        showBootstrapAlert('#newContactAlert', 'El número de CBU debe tener 22 dígitos.', 'danger');
        return;
      }

      // Si es válido, agregarlo a la lista de contactos ficticia (en un proyecto real se guardaría en BD)
      const newId = Math.max(...contacts.map(c => c.id)) + 1;
      contacts.push({
        id: newId,
        name: name,
        alias: alias,
        cbu: cbu
      });

      renderContactList(); // Volver a renderizar
      $('#newContactFormContainer').slideUp();
      $('#newContactForm')[0].reset();
      $('#addContactBtn').show();
      showBootstrapAlert('#alert-container', `Contacto "${name}" agregado con éxito.`, 'success');
    });

    // 3. Realizar búsqueda en la agenda de transferencias
    $('#searchContactForm').submit(function(event) {
      event.preventDefault();
      const searchTerm = $('#contactSearch').val().toLowerCase();

      const filteredContacts = contacts.filter(contact =>
        contact.name.toLowerCase().includes(searchTerm) ||
        contact.alias.toLowerCase().includes(searchTerm)
      );

      renderContactList(filteredContacts);
    });
    
    // Lógica para enviar dinero
    $('#sendMoneyForm').submit(function(event) {
        event.preventDefault();
        const amount = parseFloat($('#sendAmount').val());
        const currentBalance = getBalance();

        if (!selectedContactId) {
            showBootstrapAlert('#alert-container', 'Por favor, selecciona un contacto.', 'danger');
            return;
        }

        if (isNaN(amount) || amount <= 0) {
            showBootstrapAlert('#alert-container', 'Monto inválido. Ingrese un número positivo.', 'danger');
            return;
        }

        if (amount > currentBalance) {
            showBootstrapAlert('#alert-container', `Saldo insuficiente. Tu saldo es $${currentBalance.toFixed(2)}.`, 'danger');
            return;
        }

        // Lógica de transferencia
        const selectedContact = contacts.find(c => c.id === selectedContactId);
        
        // Simular transferencia
        let newBalance = currentBalance - amount;
        updateBalance(newBalance);
        
        // Agregar transacciones: Envio y Recepcion simulada
        addTransaction('transfer_sent', -amount, `Transferencia a ${selectedContact.name} (@${selectedContact.alias})`);
        // Simular que el contacto recibe el dinero, no afecta el saldo de este usuario
        // addTransaction('transfer_received', amount, `Transferencia recibida de ${selectedContact.name} - SIMULADO`); 


        // 6. Mostrar un mensaje de confirmación después de enviar dinero
        const confirmationMessage = `✅ ¡Envío exitoso! Se han transferido **$${amount.toFixed(2)}** a **${selectedContact.name}** (@${selectedContact.alias}). Nuevo Saldo: $${newBalance.toFixed(2)}`;
        showBootstrapAlert('#alert-container', confirmationMessage, 'success');
        
        // Limpiar el formulario y deseleccionar contacto
        $('#sendAmount').val('');
        $('#contactList .list-group-item').removeClass('active');
        selectedContactId = null;
        $('#sendMoneyForm').hide();
        $('#sendMoneyContainer button[type="submit"]').hide();

        // Limpiar la alerta después de un tiempo
        setTimeout(() => $('#alert-container').empty(), 5000);
    });
  }

  // =================================================================
  // 📜 LÓGICA DE TRANSACCIONES (transactions.html)
  // =================================================================
  if ($('#transactionsContainer').length) {

    // 1. Reemplazar lista de transacciones (ya se maneja con Local Storage)
    const transactions = getTransactions();

    // Función auxiliar para obtener el tipo de transacción en formato legible
    function getTipoTransaccion(type) {
      switch (type) {
        case 'deposit':
          return 'Depósito';
        case 'transfer_sent':
          return 'Transferencia Enviada';
        case 'transfer_received':
          return 'Transferencia Recibida';
        default:
          return 'Movimiento';
      }
    }

    // Función principal para mostrar los movimientos
    function mostrarUltimosMovimientos(filtro = 'todos') {
      const $list = $('#transactionsList');
      $list.empty();
      let filteredTransactions = transactions;

      if (filtro !== 'todos') {
        filteredTransactions = transactions.filter(t => t.type === filtro);
      }

      if (filteredTransactions.length === 0) {
        $list.append('<li class="list-group-item">No hay movimientos registrados para este filtro.</li>');
        return;
      }

      filteredTransactions.forEach(transaction => {
        const typeText = getTipoTransaccion(transaction.type);
        const amountSign = transaction.type === 'transfer_sent' ? '-' : '+';
        const amountClass = transaction.type === 'transfer_sent' ? 'text-danger' : 'text-success';
        const formattedDate = new Date(transaction.date).toLocaleString();

        const $li = $(`<li class="list-group-item d-flex justify-content-between align-items-center">
                         <div>
                           <strong>${typeText}</strong> (${formattedDate})<br>
                           <small>${transaction.detail}</small>
                         </div>
                         <span class="font-weight-bold ${amountClass}">
                           ${amountSign}$${Math.abs(transaction.amount).toFixed(2)}
                         </span>
                       </li>`);
        $list.append($li);
      });
    }

    // Mostrar todos los movimientos al cargar la página
    mostrarUltimosMovimientos('todos');

    // 2. Filtrar por tipo de movimiento
    $('#filterType').change(function() {
      const selectedFilter = $(this).val();
      mostrarUltimosMovimientos(selectedFilter);
    });
  }

});