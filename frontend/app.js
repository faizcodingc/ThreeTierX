const employeeForm = document.querySelector('#employee-form');
const employeeList = document.querySelector('#employee-list');
const formMessage = document.querySelector('#form-message');
const listMessage = document.querySelector('#list-message');
const apiStatus = document.querySelector('#api-status');
const formHeading = document.querySelector('#form-heading');
const submitButton = document.querySelector('#submit-button');
const cancelEditButton = document.querySelector('#cancel-edit');

async function apiRequest(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || 'Request failed. Please try again.');
  return body;
}

function showMessage(element, message = '', isError = false) {
  element.textContent = message;
  element.classList.toggle('error', isError);
}

function resetForm() {
  employeeForm.reset();
  document.querySelector('#employee-id').value = '';
  formHeading.textContent = 'Add an employee';
  submitButton.textContent = 'Add employee';
  cancelEditButton.classList.add('hidden');
}

function makeCell(text) {
  const cell = document.createElement('td');
  cell.textContent = text;
  return cell;
}

function renderEmployees(employees) {
  employeeList.replaceChildren();
  if (employees.length === 0) {
    const row = document.createElement('tr');
    const cell = makeCell('No employees yet. Add the first record above.');
    cell.colSpan = 4;
    cell.className = 'empty-state';
    row.append(cell);
    employeeList.append(row);
    return;
  }

  for (const employee of employees) {
    const row = document.createElement('tr');
    row.append(makeCell(employee.name), makeCell(employee.email), makeCell(employee.role));
    const actionsCell = document.createElement('td');
    const actions = document.createElement('div');
    actions.className = 'actions';

    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.className = 'button-small';
    editButton.textContent = 'Edit';
    editButton.addEventListener('click', () => startEdit(employee));

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'button-danger';
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', () => deleteEmployee(employee.id));

    actions.append(editButton, deleteButton);
    actionsCell.append(actions);
    row.append(actionsCell);
    employeeList.append(row);
  }
}

async function loadEmployees() {
  showMessage(listMessage);
  try {
    const employees = await apiRequest('/employees');
    renderEmployees(employees);
    apiStatus.textContent = 'API connected';
    apiStatus.className = 'status online';
  } catch (error) {
    employeeList.replaceChildren();
    const row = document.createElement('tr');
    const cell = makeCell('Could not load employees. Check that the API and database are running.');
    cell.colSpan = 4;
    cell.className = 'empty-state';
    row.append(cell);
    employeeList.append(row);
    showMessage(listMessage, error.message, true);
    apiStatus.textContent = 'API unavailable';
    apiStatus.className = 'status offline';
  }
}

function startEdit(employee) {
  document.querySelector('#employee-id').value = employee.id;
  document.querySelector('#name').value = employee.name;
  document.querySelector('#email').value = employee.email;
  document.querySelector('#role').value = employee.role;
  formHeading.textContent = 'Update employee';
  submitButton.textContent = 'Save changes';
  cancelEditButton.classList.remove('hidden');
  showMessage(formMessage, 'Editing employee #' + employee.id);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

employeeForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  showMessage(formMessage);
  const id = document.querySelector('#employee-id').value;
  const employee = {
    name: document.querySelector('#name').value.trim(),
    email: document.querySelector('#email').value.trim(),
    role: document.querySelector('#role').value.trim()
  };

  try {
    await apiRequest(id ? `/employees/${id}` : '/employees', {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(employee)
    });
    showMessage(formMessage, id ? 'Employee updated successfully.' : 'Employee added successfully.');
    resetForm();
    await loadEmployees();
  } catch (error) {
    showMessage(formMessage, error.message, true);
  }
});

async function deleteEmployee(id) {
  if (!window.confirm('Delete this employee record?')) return;
  try {
    await apiRequest(`/employees/${id}`, { method: 'DELETE' });
    showMessage(listMessage, 'Employee deleted.');
    await loadEmployees();
  } catch (error) {
    showMessage(listMessage, error.message, true);
  }
}

cancelEditButton.addEventListener('click', resetForm);
document.querySelector('#refresh-button').addEventListener('click', loadEmployees);
loadEmployees();
