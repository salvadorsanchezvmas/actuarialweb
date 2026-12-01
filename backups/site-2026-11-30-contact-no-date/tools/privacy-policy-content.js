// Privacy Policy (2026-11-26). Structure of the client's text (12 sections), adapted to Actuarial Factor and to what
// this website actually does. DRAFT: pending legal review by Actuarial Factor.
// Each block: [tag, EN, ES]. Tags: h2, h3, p, li (consecutive li = one list), lead.
const MAIL = '<a href="mailto:info@actuarialfactor.com">info@actuarialfactor.com</a>';
const link = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;

const blocks = [
  ['lead', 'Last updated: November 26, 2026', 'Última actualización: 26 de noviembre de 2026'],

  ['h2', '1. Introduction', '1. Introducción'],
  ['p', 'Actuarial Factor, LLC (“Actuarial Factor”, “we”, “us”) is an independent actuarial consulting firm with offices in Coral Gables, Florida, United States, and Mexico City, Mexico. We appreciate your trust. This Privacy Policy explains what personal information we collect through www.actuarialfactor.com (the “Site”), how we use it and protect it, and the choices you have. By using the Site, you acknowledge this Privacy Policy.',
    'Actuarial Factor, LLC (“Actuarial Factor”, “nosotros”) es una firma independiente de consultoría actuarial con oficinas en Coral Gables, Florida, Estados Unidos, y en la Ciudad de México, México. Agradecemos su confianza. Esta Política de Privacidad explica qué información personal recabamos a través de www.actuarialfactor.com (el “Sitio”), cómo la usamos y protegemos, y las opciones que usted tiene. Al usar el Sitio, usted reconoce esta Política de Privacidad.'],

  ['h2', '2. Data collected', '2. Datos que recabamos'],
  ['h3', 'Data storage location', 'Ubicación del almacenamiento'],
  ['p', 'The Site and its database are hosted by third-party hosting providers that apply industry-standard security measures. Your information may be processed in the United States and in Mexico, where our offices are located.',
    'El Sitio y su base de datos están alojados con proveedores de hosting externos que aplican medidas de seguridad estándar de la industria. Su información puede tratarse en Estados Unidos y en México, donde se encuentran nuestras oficinas.'],
  ['h3', 'Contact form', 'Formulario de contacto'],
  ['p', 'When you request a consultation or contact us, we collect the information you enter in the form: first and last name, company, email address, phone number, service of interest, preferred date, message, and your consent. We also record your IP address and browser user agent to protect the form against spam and abuse. Submissions are sent to our company email and stored in our database. They are kept only to respond to you and provide customer service; they are never sold or used for marketing purposes.',
    'Cuando solicita una consulta o nos contacta, recabamos la información que ingresa en el formulario: nombre(s) y apellidos, empresa, correo electrónico, teléfono, servicio de interés, fecha preferida, mensaje y su consentimiento. También registramos su dirección IP y el agente de usuario de su navegador para proteger el formulario contra spam y abusos. Los envíos llegan a nuestro correo institucional y se guardan en nuestra base de datos. Solo se conservan para responderle y darle atención; nunca se venden ni se usan con fines de marketing.'],
  ['h3', 'Client portal accounts', 'Cuentas del portal de clientes'],
  ['p', 'Client portal accounts are created or approved by our administrators. For each account we store the name, email address, role, and a password that is kept only as a secure hash (we cannot read it). We also record sign-in activity to keep accounts secure.',
    'Las cuentas del portal de clientes las crean o aprueban nuestros administradores. Para cada cuenta guardamos el nombre, el correo electrónico, el rol y una contraseña que se conserva únicamente cifrada mediante hash (no podemos leerla). También registramos la actividad de inicio de sesión para mantener seguras las cuentas.'],
  ['h3', 'Client files', 'Archivos de clientes'],
  ['p', `Documents that clients share with us through the portal are stored in Actuarial Factor’s Microsoft OneDrive / SharePoint environment and are used only to provide our services. See the ${link('https://privacy.microsoft.com/privacystatement', 'Microsoft Privacy Statement')}.`,
    `Los documentos que los clientes comparten con nosotros a través del portal se guardan en el entorno de Microsoft OneDrive / SharePoint de Actuarial Factor y se usan únicamente para prestar nuestros servicios. Consulte la ${link('https://privacy.microsoft.com/privacystatement', 'Declaración de privacidad de Microsoft')}.`],
  ['h3', 'Analytics', 'Analítica'],
  ['p', 'We do not currently use analytics or advertising tracking on the Site. If we add them in the future, they will only run with your prior consent through the cookie settings.',
    'Actualmente no usamos herramientas de analítica ni de seguimiento publicitario en el Sitio. Si las agregamos en el futuro, solo funcionarán con su consentimiento previo a través de la configuración de cookies.'],
  ['h3', 'How we use personal data', 'Para qué usamos los datos personales'],
  ['p', 'We use your personal information to:', 'Usamos su información personal para:'],
  ['li', 'Respond to your inquiries and schedule consultations;', 'Responder sus solicitudes y agendar consultas;'],
  ['li', 'Provide our actuarial services and exchange documents with our clients;', 'Prestar nuestros servicios actuariales e intercambiar documentos con nuestros clientes;'],
  ['li', 'Verify the identity of portal users and keep their accounts secure;', 'Verificar la identidad de los usuarios del portal y mantener seguras sus cuentas;'],
  ['li', 'Send service-related messages, such as request confirmations and password resets;', 'Enviar mensajes relacionados con el servicio, como confirmaciones de solicitudes y restablecimiento de contraseñas;'],
  ['li', 'Prevent fraud, spam and unauthorized access;', 'Prevenir fraudes, spam y accesos no autorizados;'],
  ['li', 'Keep the Site working properly and comply with our legal obligations.', 'Mantener el buen funcionamiento del Sitio y cumplir con nuestras obligaciones legales.'],

  ['h2', '3. Embedded content', '3. Contenido incrustado'],
  ['p', 'Some pages may include content from other websites. Embedded content behaves in the same way as if you visited the other website: that website may collect data about you, use cookies, and track your interaction with the content.',
    'Algunas páginas pueden incluir contenido de otros sitios web. El contenido incrustado se comporta igual que si usted visitara ese otro sitio: puede recabar datos sobre usted, usar cookies y registrar su interacción con el contenido.'],
  ['h3', 'Google Maps', 'Google Maps'],
  ['p', `Our Contact page shows the location of our offices with Google Maps. The maps are not loaded, no Google cookies are set and your IP address is not sent to Google until you accept functional cookies. See the ${link('https://policies.google.com/privacy', 'Google Privacy Policy')}.`,
    `Nuestra página de Contacto muestra la ubicación de nuestras oficinas con Google Maps. Los mapas no se cargan, Google no instala cookies y su dirección IP no se envía a Google hasta que usted acepta las cookies funcionales. Consulte la ${link('https://policies.google.com/privacy', 'Política de privacidad de Google')}.`],
  ['h3', 'Consent choice', 'Su elección de consentimiento'],
  ['p', 'You decide which optional content is loaded. You can review or change your choice at any time with the cookie settings button shown at the bottom of every page.',
    'Usted decide qué contenido opcional se carga. Puede revisar o cambiar su elección en cualquier momento con el botón de configuración de cookies que aparece en la parte inferior de cada página.'],

  ['h2', '4. Cookies', '4. Cookies'],
  ['p', 'Cookies and similar technologies (such as your browser’s local storage) are small pieces of data saved on your device to help the Site work and remember your preferences. You can also block or delete cookies in your browser settings; some features, such as signing in to the client portal, may not work without them.',
    'Las cookies y tecnologías similares (como el almacenamiento local de su navegador) son pequeños datos que se guardan en su dispositivo para que el Sitio funcione y recuerde sus preferencias. También puede bloquear o eliminar cookies desde la configuración de su navegador; algunas funciones, como iniciar sesión en el portal de clientes, podrían no funcionar sin ellas.'],
  ['h3', 'Necessary (all visitors)', 'Necesarias (todos los visitantes)'],
  ['li', '<strong>af_consent</strong>: stores your cookie choices.', '<strong>af_consent</strong>: guarda sus preferencias de cookies.'],
  ['li', '<strong>af_lang</strong>: remembers your language (English or Spanish).', '<strong>af_lang</strong>: recuerda su idioma (inglés o español).'],
  ['li', '<strong>af_fab_pos</strong>: remembers where you placed the cookie settings button.', '<strong>af_fab_pos</strong>: recuerda dónde colocó el botón de configuración de cookies.'],
  ['h3', 'Necessary (signed-in clients)', 'Necesarias (clientes con sesión iniciada)'],
  ['li', '<strong>af_session</strong>: keeps you signed in to the client portal. It is secure and HTTP-only, and expires after a few hours or when you sign out.', '<strong>af_session</strong>: mantiene su sesión iniciada en el portal de clientes. Es segura y solo HTTP, y expira después de algunas horas o al cerrar sesión.'],
  ['h3', 'Functional (only with your consent)', 'Funcionales (solo con su consentimiento)'],
  ['li', '<strong>Google Maps</strong>: cookies set by Google when the office maps are loaded.', '<strong>Google Maps</strong>: cookies que instala Google al cargar los mapas de las oficinas.'],

  ['h2', '5. Who has access to your data', '5. Quién tiene acceso a sus datos'],
  ['p', 'Your personal information can be accessed only by:', 'Su información personal solo puede ser consultada por:'],
  ['li', 'Authorized Actuarial Factor staff who need it to respond to you or provide our services;', 'Personal autorizado de Actuarial Factor que la necesita para responderle o prestar nuestros servicios;'],
  ['li', 'Our system administrators, to operate and secure the Site.', 'Nuestros administradores de sistemas, para operar y proteger el Sitio.'],
  ['p', 'Portal users can only see the files shared with their own account.', 'Los usuarios del portal solo pueden ver los archivos compartidos con su propia cuenta.'],

  ['h2', '6. Third-party access to your data', '6. Acceso de terceros a sus datos'],
  ['p', 'We do not sell, rent or share your personal information with third parties for their own marketing. We only share limited data with service providers that help us run the Site and provide our services, under confidentiality obligations:',
    'No vendemos, rentamos ni compartimos su información personal con terceros para sus propios fines de marketing. Solo compartimos datos limitados con proveedores que nos ayudan a operar el Sitio y prestar nuestros servicios, bajo obligaciones de confidencialidad:'],
  ['li', 'Our hosting and email delivery providers;', 'Nuestros proveedores de hosting y de envío de correo electrónico;'],
  ['li', 'Microsoft (OneDrive / SharePoint), for the files shared through the client portal;', 'Microsoft (OneDrive / SharePoint), para los archivos compartidos a través del portal de clientes;'],
  ['li', 'Google, only if you choose to load the maps.', 'Google, solo si usted decide cargar los mapas.'],

  ['h2', '7. How long we retain your data', '7. Cuánto tiempo conservamos sus datos'],
  ['p', 'Contact requests are kept for as long as needed to respond to you and to keep reasonable business records. Client portal accounts are kept while the business relationship is active. Session data is deleted automatically when it expires. You can ask us to delete your data at any time (see section 9).',
    'Las solicitudes de contacto se conservan el tiempo necesario para responderle y mantener registros razonables del negocio. Las cuentas del portal de clientes se conservan mientras la relación comercial esté activa. Los datos de sesión se eliminan automáticamente al expirar. Puede pedirnos en cualquier momento que eliminemos sus datos (vea la sección 9).'],

  ['h2', '8. Security measures', '8. Medidas de seguridad'],
  ['p', 'The Site uses SSL/HTTPS encryption throughout. Passwords are stored only as secure hashes, sessions expire automatically, and access to information is restricted by role.',
    'El Sitio usa cifrado SSL/HTTPS en todas sus páginas. Las contraseñas se guardan únicamente cifradas mediante hash, las sesiones expiran automáticamente y el acceso a la información está restringido por rol.'],
  ['p', 'In case of a data breach, we will immediately take the steps needed to protect the integrity of our systems, notify affected users, and reset passwords if necessary.',
    'En caso de una vulneración de datos, tomaremos de inmediato las medidas necesarias para proteger la integridad de nuestros sistemas, notificaremos a los usuarios afectados y restableceremos contraseñas si es necesario.'],

  ['h2', '9. Your data rights', '9. Sus derechos sobre sus datos'],
  ['h3', 'General rights', 'Derechos generales'],
  ['p', `You can request a copy of the personal data we hold about you, ask us to correct it, or ask us to delete it by writing to ${MAIL}. We may keep data that we are required to retain for administrative, legal or security purposes. If all of your data is deleted, we may no longer be able to provide services through the client portal.`,
    `Puede solicitar una copia de los datos personales que tenemos sobre usted, pedirnos que los corrijamos o que los eliminemos escribiendo a ${MAIL}. Podemos conservar los datos que estemos obligados a mantener por motivos administrativos, legales o de seguridad. Si se eliminan todos sus datos, es posible que ya no podamos prestarle servicios a través del portal de clientes.`],
  ['h3', 'Residents of Mexico', 'Residentes en México'],
  ['p', `Under Mexico’s Federal Law on the Protection of Personal Data Held by Private Parties, you may exercise your rights of Access, Rectification, Cancellation and Opposition (ARCO), and revoke your consent, by writing to ${MAIL}.`,
    `Conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares, usted puede ejercer sus derechos de Acceso, Rectificación, Cancelación y Oposición (ARCO), así como revocar su consentimiento, escribiendo a ${MAIL}.`],

  ['h2', '10. Third-party websites', '10. Sitios web de terceros'],
  ['p', 'The Site may include links to third-party websites, such as LinkedIn. These websites are not covered by this Privacy Policy, and we are not responsible for their content or privacy practices. Social media links do not connect you to those services unless you click on them. Please review the privacy policy of each website you visit.',
    'El Sitio puede incluir enlaces a sitios web de terceros, como LinkedIn. Esos sitios no están cubiertos por esta Política de Privacidad y no somos responsables de su contenido ni de sus prácticas de privacidad. Los enlaces a redes sociales no lo conectan con esos servicios a menos que haga clic en ellos. Le recomendamos revisar la política de privacidad de cada sitio que visite.'],

  ['h2', '11. Release of your data for legal purposes', '11. Divulgación de sus datos por motivos legales'],
  ['p', 'We may disclose your information when we are required to do so by law, a court order or a request from a competent authority, or when we believe in good faith that it is necessary to protect our rights, prevent fraud, or respond to a legal claim. Any such disclosure will be made in compliance with applicable law.',
    'Podemos divulgar su información cuando la ley, una orden judicial o el requerimiento de una autoridad competente así lo exijan, o cuando consideremos de buena fe que es necesario para proteger nuestros derechos, prevenir fraudes o atender una reclamación legal. Cualquier divulgación de este tipo se hará conforme a la legislación aplicable.'],

  ['h2', '12. Amendments', '12. Modificaciones'],
  ['p', 'We may update this Privacy Policy from time to time. When we do, we will publish the new version on this page and change the “Last updated” date above.',
    'Podemos actualizar esta Política de Privacidad de vez en cuando. Cuando lo hagamos, publicaremos la nueva versión en esta página y cambiaremos la fecha de “Última actualización” indicada arriba.'],

  ['h2', 'Contact', 'Contacto'],
  ['p', `If you have any questions about this Privacy Policy or your personal data, please write to ${MAIL}.`,
    `Si tiene preguntas sobre esta Política de Privacidad o sobre sus datos personales, escríbanos a ${MAIL}.`],
];

module.exports = { blocks };
