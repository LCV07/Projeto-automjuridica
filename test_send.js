(async function(){
  try{
    const body = {
      clientName: 'Cliente Teste',
      caseNumber: '12345',
      email: 'leo0794@hotmail.com',
      channel: 'Email',
      eventType: 'Audiência',
      description: 'Teste de envio via API',
      eventDate: new Date().toISOString()
    };
    const res = await fetch('http://localhost:3000/api/notifications/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    console.log('STATUS', res.status);
    const text = await res.text();
    console.log('BODY:', text);
  } catch (e) {
    console.error('ERROR', e);
  }
})();
