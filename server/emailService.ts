import sgMail from '@sendgrid/mail';

let connectionSettings: any;

async function getCredentials() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=sendgrid',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  if (!connectionSettings || (!connectionSettings.settings.api_key || !connectionSettings.settings.from_email)) {
    throw new Error('SendGrid not connected');
  }
  return { apiKey: connectionSettings.settings.api_key, email: connectionSettings.settings.from_email };
}

async function getUncachableSendGridClient() {
  const { apiKey, email } = await getCredentials();
  sgMail.setApiKey(apiKey);
  return {
    client: sgMail,
    fromEmail: email
  };
}

export async function sendWelcomeEmail(toEmail: string, userName: string, role: string): Promise<boolean> {
  try {
    const { client, fromEmail } = await getUncachableSendGridClient();
    
    const baseUrl = process.env.REPLIT_DEV_DOMAIN 
      ? `https://${process.env.REPLIT_DEV_DOMAIN}`
      : process.env.REPLIT_DEPLOYMENT_URL 
      ? `https://${process.env.REPLIT_DEPLOYMENT_URL}`
      : 'http://localhost:5000';
    
    const roleMessage = role === 'brand' 
      ? 'You can now discover and connect with top African creators for your campaigns.'
      : 'You can now create your profile, showcase your work, and connect with brands.';
    
    const msg = {
      to: toEmail,
      from: fromEmail,
      subject: 'Welcome to Content Africa!',
      text: `Hi ${userName},\n\nWelcome to Content Africa! Your account has been created successfully.\n\n${roleMessage}\n\nLog in now at ${baseUrl} to get started.\n\nBest regards,\nThe Content Africa Team`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #1a1a1a; margin: 0; padding: 40px 20px;">
          <div style="max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #2d1f1f 0%, #1a1a1a 100%); border-radius: 16px; overflow: hidden; border: 1px solid rgba(255,255,255,0.1);">
            <div style="padding: 40px; text-align: center; background: linear-gradient(135deg, #722F37 0%, #4A1C24 100%);">
              <h1 style="color: #F5E6D3; margin: 0; font-size: 28px; font-weight: bold;">Content Africa</h1>
              <p style="color: rgba(245,230,211,0.8); margin: 8px 0 0 0; font-size: 14px;">The Heart of African Influence</p>
            </div>
            <div style="padding: 40px;">
              <h2 style="color: #ffffff; margin: 0 0 16px 0; font-size: 24px;">Welcome, ${userName}!</h2>
              <p style="color: rgba(255,255,255,0.7); line-height: 1.6; margin: 0 0 24px 0;">Your Content Africa account has been created successfully!</p>
              <p style="color: rgba(255,255,255,0.7); line-height: 1.6; margin: 0 0 24px 0;">${roleMessage}</p>
              <div style="text-align: center; margin: 32px 0;">
                <a href="${baseUrl}" style="display: inline-block; background: linear-gradient(135deg, #722F37 0%, #4A1C24 100%); color: #F5E6D3; text-decoration: none; padding: 16px 40px; border-radius: 12px; font-weight: bold; font-size: 16px;">Log In Now</a>
              </div>
            </div>
            <div style="padding: 24px 40px; background: rgba(0,0,0,0.3); text-align: center;">
              <p style="color: rgba(255,255,255,0.4); font-size: 12px; margin: 0;">© 2026 Content Africa. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    await client.send(msg);
    console.log('Welcome email sent to:', toEmail);
    return true;
  } catch (error) {
    console.error('Failed to send welcome email:', error);
    return false;
  }
}

export async function sendActivationEmail(toEmail: string, activationToken: string, userName: string): Promise<boolean> {
  try {
    const { client, fromEmail } = await getUncachableSendGridClient();
    
    const baseUrl = process.env.REPLIT_DEV_DOMAIN 
      ? `https://${process.env.REPLIT_DEV_DOMAIN}`
      : process.env.REPLIT_DEPLOYMENT_URL 
      ? `https://${process.env.REPLIT_DEPLOYMENT_URL}`
      : 'http://localhost:5000';
    
    const activationLink = `${baseUrl}/?activate=${activationToken}`;
    
    const msg = {
      to: toEmail,
      from: fromEmail,
      subject: 'Activate Your Content Africa Account',
      text: `Hi ${userName},\n\nWelcome to Content Africa! Please click the link below to activate your account:\n\n${activationLink}\n\nThis link will expire in 24 hours.\n\nIf you didn't create an account, please ignore this email.\n\nBest regards,\nThe Content Africa Team`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #1a1a1a; margin: 0; padding: 40px 20px;">
          <div style="max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #2d1f1f 0%, #1a1a1a 100%); border-radius: 16px; overflow: hidden; border: 1px solid rgba(255,255,255,0.1);">
            <div style="padding: 40px; text-align: center; background: linear-gradient(135deg, #722F37 0%, #4A1C24 100%);">
              <h1 style="color: #F5E6D3; margin: 0; font-size: 28px; font-weight: bold;">Content Africa</h1>
              <p style="color: rgba(245,230,211,0.8); margin: 8px 0 0 0; font-size: 14px;">The Heart of African Influence</p>
            </div>
            <div style="padding: 40px;">
              <h2 style="color: #ffffff; margin: 0 0 16px 0; font-size: 24px;">Welcome, ${userName}!</h2>
              <p style="color: rgba(255,255,255,0.7); line-height: 1.6; margin: 0 0 24px 0;">Thank you for joining Content Africa. To get started, please activate your account by clicking the button below:</p>
              <div style="text-align: center; margin: 32px 0;">
                <a href="${activationLink}" style="display: inline-block; background: linear-gradient(135deg, #722F37 0%, #4A1C24 100%); color: #F5E6D3; text-decoration: none; padding: 16px 40px; border-radius: 12px; font-weight: bold; font-size: 16px;">Activate My Account</a>
              </div>
              <p style="color: rgba(255,255,255,0.5); font-size: 14px; margin: 24px 0 0 0;">This link will expire in 24 hours. If you didn't create an account, please ignore this email.</p>
            </div>
            <div style="padding: 24px 40px; background: rgba(0,0,0,0.3); text-align: center;">
              <p style="color: rgba(255,255,255,0.4); font-size: 12px; margin: 0;">© 2026 Content Africa. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    await client.send(msg);
    console.log('Activation email sent to:', toEmail);
    return true;
  } catch (error) {
    console.error('Failed to send activation email:', error);
    return false;
  }
}

export async function sendLoginLinkEmail(toEmail: string, loginToken: string, userName: string): Promise<boolean> {
  try {
    const { client, fromEmail } = await getUncachableSendGridClient();
    
    const baseUrl = process.env.REPLIT_DEV_DOMAIN 
      ? `https://${process.env.REPLIT_DEV_DOMAIN}`
      : process.env.REPLIT_DEPLOYMENT_URL 
      ? `https://${process.env.REPLIT_DEPLOYMENT_URL}`
      : 'http://localhost:5000';
    
    const loginLink = `${baseUrl}/?login_token=${loginToken}`;
    
    const msg = {
      to: toEmail,
      from: fromEmail,
      subject: 'Your Content Africa Login Link',
      text: `Hi ${userName},\n\nClick the link below to log in to your Content Africa account:\n\n${loginLink}\n\nThis link will expire in 15 minutes.\n\nIf you didn't request this, please ignore this email.\n\nBest regards,\nThe Content Africa Team`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #1a1a1a; margin: 0; padding: 40px 20px;">
          <div style="max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #2d1f1f 0%, #1a1a1a 100%); border-radius: 16px; overflow: hidden; border: 1px solid rgba(255,255,255,0.1);">
            <div style="padding: 40px; text-align: center; background: linear-gradient(135deg, #722F37 0%, #4A1C24 100%);">
              <h1 style="color: #F5E6D3; margin: 0; font-size: 28px; font-weight: bold;">Content Africa</h1>
              <p style="color: rgba(245,230,211,0.8); margin: 8px 0 0 0; font-size: 14px;">The Heart of African Influence</p>
            </div>
            <div style="padding: 40px;">
              <h2 style="color: #ffffff; margin: 0 0 16px 0; font-size: 24px;">Welcome back, ${userName}!</h2>
              <p style="color: rgba(255,255,255,0.7); line-height: 1.6; margin: 0 0 24px 0;">Click the button below to securely log in to your account:</p>
              <div style="text-align: center; margin: 32px 0;">
                <a href="${loginLink}" style="display: inline-block; background: linear-gradient(135deg, #722F37 0%, #4A1C24 100%); color: #F5E6D3; text-decoration: none; padding: 16px 40px; border-radius: 12px; font-weight: bold; font-size: 16px;">Log In to My Account</a>
              </div>
              <p style="color: rgba(255,255,255,0.5); font-size: 14px; margin: 24px 0 0 0;">This link will expire in 15 minutes. If you didn't request this, please ignore this email.</p>
            </div>
            <div style="padding: 24px 40px; background: rgba(0,0,0,0.3); text-align: center;">
              <p style="color: rgba(255,255,255,0.4); font-size: 12px; margin: 0;">© 2026 Content Africa. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    await client.send(msg);
    console.log('Login link email sent to:', toEmail);
    return true;
  } catch (error) {
    console.error('Failed to send login link email:', error);
    return false;
  }
}
