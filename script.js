// Data storage
let users = {};
let books = [];
let fines = {};
let currentUser = null;

// Page management
function showPage(id) {
  document.querySelectorAll('.container').forEach(page => {
    page.classList.remove('active');
  });
  document.getElementById(id).classList.add('active');
}

function showSignup() {
  showPage('signupPage');
}

function showLogin() {
  showPage('mainPage');
}

function backToAdmin() {
  showPage('adminDashboard');
}

function backToStudent() {
  showPage('studentDashboard');
}

function navigateTo(pageId) {
  showPage(pageId);
  if (pageId === 'addBookPage') renderBooks('bookList', books, document.getElementById('bookSearch').value);
  if (pageId === 'availableBooksPage') renderBooks('studentBookList', books, document.getElementById('studentBookSearch').value);
  if (pageId === 'issuedBookPage') showIssued();
  if (pageId === 'quizPage') startQuiz();
}

// Login and Signup
function loginUser() {
  const role = document.getElementById('roleSelect').value;
  const user = document.getElementById('loginUsername').value;
  const pass = document.getElementById('loginPassword').value;

  if (role === 'admin') {
    if (user === 'admin' && pass === 'admin123') {
      showPage('adminDashboard');
    } else {
      alert('Wrong admin credentials!');
    }
  } else {
    if (users[user] && users[user].password === pass) {
      currentUser = user;
      showPage('studentDashboard');
    } else {
      alert('Invalid student login!');
    }
  }
}

function signupUser() {
  const user = document.getElementById('signupUsername').value;
  const pass = document.getElementById('signupPassword').value;
  const details = document.getElementById('signupDetails').value;

  if (!user || !pass) return alert('Please enter all fields');
  if (users[user]) return alert('Username already exists');

  users[user] = { password: pass, details, issuedBook: null, returnDate: null };
  alert('Signup successful! Please login.');
  showLogin();
}

// Admin: Add Book
function addBook() {
  const title = document.getElementById('bookTitle').value;
  const author = document.getElementById('bookAuthor').value;
  const genre = document.getElementById('bookGenre').value;

  if (!title || !author || !genre) return alert('Fill all fields!');
  books.push({ title, author, genre });
  renderBooks('bookList', books, '');
}

// Render books
function renderBooks(containerId, list, filter) {
  const container = document.getElementById(containerId);
  const search = filter.toLowerCase();
  container.innerHTML = '';
  list.filter(b => b.title.toLowerCase().includes(search)).forEach(book => {
    container.innerHTML += `<div><strong>${book.title}</strong> by ${book.author} (${book.genre})</div>`;
  });
}

// Admin: Issue Book
function issueBook() {
  const user = document.getElementById('issueUsername').value;
  const bookTitle = document.getElementById('issueBookTitle').value;
  const returnDate = document.getElementById('returnDate').value;

  if (!users[user]) return alert('User not found');
  const book = books.find(b => b.title === bookTitle);
  if (!book) return alert('Book not found');

  users[user].issuedBook = book;
  users[user].returnDate = returnDate;
  books = books.filter(b => b.title !== bookTitle);
  alert('Book issued!');
}

// Admin: Assign Fine
function assignFine() {
  const user = document.getElementById('fineUsername').value;
  const reason = document.getElementById('fineReason').value;
  const amount = document.getElementById('fineAmount').value;

  if (!users[user]) return alert('User not found');
  if (!fines[user]) fines[user] = [];
  fines[user].push(`${reason}: ₹${amount}`);
  alert('Fine assigned!');
}

// Student: Show Issued Info
function showIssued() {
  const info = document.getElementById('issuedInfo');
  const fine = document.getElementById('fineInfo');
  const user = users[currentUser];

  info.innerHTML = user.issuedBook
    ? `📕 ${user.issuedBook.title} by ${user.issuedBook.author} (${user.issuedBook.genre})<br>Return by: ${user.returnDate}`
    : 'No book issued.';

  fine.innerHTML = (fines[currentUser] || []).map(f => `<div>💸 ${f}</div>`).join('') || 'No fines.';
}

// Logout
function logout() {
  currentUser = null;
  showPage('mainPage');
}

// Genre Quiz
const quizQuestions = [
  { q: "Do you enjoy solving mysteries?", a: "Mystery" },
  { q: "Do you like magical worlds?", a: "Fantasy" },
  { q: "Do you enjoy real-life stories?", a: "Biography" },
  { q: "Do you like futuristic space themes?", a: "Sci-Fi" },
  { q: "Do you love romantic plots?", a: "Romance" },
  { q: "Do you enjoy non-fiction facts?", a: "Non-Fiction" },
  { q: "Do you like horror and thrill?", a: "Horror" },
  { q: "Do you enjoy crime investigations?", a: "Crime" },
  { q: "Do you love history-based stories?", a: "History" },
  { q: "Do you enjoy jokes and comedy?", a: "Humor" }
];

let quizIndex = 0;
let genreCount = {};

function startQuiz() {
  quizIndex = 0;
  genreCount = {};
  document.getElementById('quizResult').innerText = '';
  showQuizQuestion();
}

function showQuizQuestion() {
  const quizContainer = document.getElementById('quizContainer');
  if (quizIndex >= quizQuestions.length) {
    const result = Object.entries(genreCount).sort((a, b) => b[1] - a[1])[0]?.[0] || 'any';
    document.getElementById('quizResult').innerText = `🎉 You might enjoy reading ${result} books!`;
    quizContainer.innerHTML = '';
    return;
  }

  const { q, a } = quizQuestions[quizIndex];
  quizContainer.innerHTML = `
    <p>${q}</p>
    <button onclick="recordAnswer('${a}', true)">Yes</button>
    <button onclick="recordAnswer('${a}', false)">No</button>
  `;
}

function recordAnswer(genre, liked) {
  if (liked) genreCount[genre] = (genreCount[genre] || 0) + 1;
  quizIndex++;
  showQuizQuestion();
}
