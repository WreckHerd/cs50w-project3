document.addEventListener('DOMContentLoaded', function() {
  // Use buttons to toggle between views
  document.querySelector('#inbox').addEventListener('click', () => load_mailbox('inbox'));
  document.querySelector('#sent').addEventListener('click', () => load_mailbox('sent'));
  document.querySelector('#archived').addEventListener('click', () => load_mailbox('archive'));
  document.querySelector('#compose').addEventListener('click', compose_email);
  document.querySelector('#compose-form').onsubmit = send_email;
  // By default, load the inbox
  load_mailbox('inbox');
});

function archive(button){
  const id = button.value;
  console.log('hi') 
  fetch(`/emails/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
        archived: true 
    })
  })
  .then(load_mailbox('inbox'));
}

function unarchive(button){
  const id = button.value;
  fetch(`/emails/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
        archived: false
    })
  })
  .then(load_mailbox('archive'));
}

function load_email(event) {

  const id = parseInt(event.currentTarget.id);
  document.querySelector('#email-view').innerHTML = "";

  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'none';
  document.querySelector('#email-view').style.display = 'block';

  fetch(`/emails/${id}`)
  .then(response => response.json())
  .then(email => {
      // Print email
      console.log(email);

      // ... do something else with email ...
      const div = document.createElement('div');
      div.innerHTML = `
      <hr>
      <div> From: ${email.sender} </div>
      <div> To: ${email.recipients} </div>
      <div> Subject: ${email.subject} </div>
      <div> TimeStamp: ${email.timestamp} </div>
      <div> Body: ${email.body} </div>
      <hr>
      `;
      document.querySelector('#email-view').append(div);
  });

  fetch(`/emails/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
        read: true
    })
  })
  .then(console.log('done'));

}

function send_email(event) {
  event.preventDefault();
  fetch('/emails', {
    method: 'POST',
    body: JSON.stringify({
        recipients: document.querySelector('#compose-recipients').value,
        subject:  document.querySelector('#compose-subject').value,
        body:  document.querySelector('#compose-body').value
    })
  })
  .then(response => response.json())
  .then(result => {
      // Print result
      console.log(result);
      load_mailbox('sent');
  })
  .catch(error => {
      console.error('Fetch error:', error);
  });
}

function compose_email() {
  // Show compose view and hide other views
  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'block';
  document.querySelector('#email-view').style.display = 'none';

  // Clear out composition fields
  document.querySelector('#compose-recipients').value = '';
  document.querySelector('#compose-subject').value = '';
  document.querySelector('#compose-body').value = '';
}

function load_mailbox(mailbox) {
  
  // Show the mailbox and hide other views
  document.querySelector('#emails-view').style.display = 'block';
  document.querySelector('#compose-view').style.display = 'none';
  document.querySelector('#email-view').style.display = 'none';

  // Show the mailbox name
  document.querySelector('#emails-view').innerHTML = `<h3>${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}</h3>`;

fetch(`/emails/${mailbox}`)
.then(response => response.json())
.then(emails => {
    // Print emails
    console.log(emails);

    // ... do something else with emails ...
    for (const email of emails) {
      const div = document.createElement('div');
      div.id = email.id;
      div.classList.add('email-div');
      div.innerHTML = `
      <hr>
      <div> From: ${email.sender} </div>
      <div> To: ${email.recipients} </div>
      <div> Subject: ${email.subject} </div>
      <div> TimeStamp: ${email.timestamp} </div>
      `;
      div.addEventListener('click', load_email);

      const button = document.createElement('button');
      button.addEventListener('click', function(){
        if (email.archived) {
          unarchive(this);
        } else {
          archive(this);
        }
      });
      button.value = email.id;
      button.innerHTML = email.archived ? 'unarchive' : 'archive';

      if (email.read) {
        div.classList.remove('whitebox');
        div.classList.add('greybox');
      } else {
        div.classList.add('whitebox');
        div.classList.remove('greybox');
      }
      document.querySelector('#emails-view').append(div);
      document.querySelector('#emails-view').append(button);
    }
});
}