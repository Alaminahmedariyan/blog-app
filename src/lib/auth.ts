import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./prisma";
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false, // Use true for port 465, false for port 587
  auth: {
    user: process.env.APP_USER,
    pass: process.env.APP_USER_PASSWORD,
  },
});

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql", // or "mysql", "postgresql", ...etc
  }),
  trustedOrigins: [process.env.APP_URL!],
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "USER",
        required: false,
      },
      phone: {
        type: "string",
        required: false,
      },
      status: {
        type: "string",
        defaultValue: "ACTIVE",
        required: false,
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
    requireEmailVerification: true,
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url, token }, request) => {
      try {
        const verificationUrl = `${process.env.APP_URL}/verify-email?token=${token}`;
        const htmlContent = `
            <!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Email Verification</title>
    <style>
        @media only screen and (max-width: 600px) {
            .container {
                width: 100% !important;
                padding: 20px !important;
            }
            .header { padding: 25px 20px !important; }
            .content { padding: 30px 20px !important; }
            .button { padding: 12px 25px !important; font-size: 15px !important; }
        }
        .hover-effect:hover { opacity: 0.9; transform: translateY(-2px); transition: all 0.3s ease; }
        .footer a { color: #718096 !important; text-decoration: none; }
        .footer a:hover { text-decoration: underline; }
    </style>
</head>
<body style="margin: 0; padding: 0; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
    
    <div style="padding: 60px 20px;">
        <div class="container" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.15);">
            
            <!-- Header with Gradient -->
            <div class="header" style="background: linear-gradient(90deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center;">
                <div style="display: inline-block; background-color: rgba(255,255,255,0.1); padding: 15px; border-radius: 50%; margin-bottom: 20px;">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                        <path d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                    </svg>
                </div>
                <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: 0.5px;">Welcome to Prisma Blog!</h1>
            </div>

            <!-- Content -->
            <div class="content" style="padding: 50px 40px;">
                
                <!-- Greeting -->
                <div style="display: flex; align-items: center; margin-bottom: 30px;">
                    <div style="width: 50px; height: 50px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-right: 15px; color: white; font-weight: bold; font-size: 18px;">
                        ${user.name ? user.name.charAt(0).toUpperCase() : "U"}
                    </div>
                    <div>
                        <h2 style="color: #2d3748; margin: 0 0 5px 0; font-size: 22px;">Hello ${
                          user.name || "Valued User"
                        },</h2>
                        <p style="color: #718096; margin: 0; font-size: 15px;">Welcome to our community!</p>
                    </div>
                </div>

                <!-- Main Message -->
                <div style="background-color: #f8fafc; border-left: 4px solid #667eea; padding: 20px; border-radius: 0 8px 8px 0; margin-bottom: 30px;">
                    <p style="color: #4a5568; font-size: 16px; line-height: 1.6; margin: 0;">
                        Thank you for joining <strong style="color: #2d3748;">Prisma Blog</strong> - your gateway to amazing content and insights. 
                        Please verify your email address to unlock all features and start your journey with us.
                    </p>
                </div>

                <!-- Verification Button -->
                <div style="text-align: center; margin: 40px 0;">
                    <a href="${verificationUrl}" 
                       class="button hover-effect"
                       style="background: linear-gradient(90deg, #667eea 0%, #764ba2 100%); 
                              color: #ffffff; 
                              padding: 16px 40px; 
                              text-decoration: none; 
                              border-radius: 50px; 
                              font-weight: 600; 
                              display: inline-block; 
                              font-size: 16px;
                              box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);">
                        Verify Email Address
                    </a>
                </div>

                <!-- Link Fallback -->
                <div style="background-color: #f8fafc; padding: 20px; border-radius: 10px; margin: 30px 0; border: 1px solid #e2e8f0;">
                    <p style="color: #718096; font-size: 14px; margin: 0 0 12px 0;">
                        <strong>Tip:</strong> If the button doesn't work, copy and paste this link:
                    </p>
                    <div style="background: white; padding: 12px; border-radius: 6px; border: 1px dashed #cbd5e0;">
                        <a href="${verificationUrl}" 
                           style="color: #667eea; 
                                  text-decoration: none; 
                                  font-size: 14px; 
                                  word-break: break-all;
                                  line-height: 1.4;">
                            ${verificationUrl}
                        </a>
                    </div>
                </div>

                <!-- Security Note -->
                <div style="padding: 15px; background-color: #fff5f5; border-radius: 10px; border: 1px solid #fed7d7;">
                    <div style="display: flex; align-items: flex-start;">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="#c53030" style="margin-right: 10px; flex-shrink: 0;">
                            <path d="M12 2L1 21h22L12 2zm0 4l7 12H5l7-12z"/>
                            <path d="M11 10v4h2v-4h-2zM11 16v2h2v-2h-2z"/>
                        </svg>
                        <div>
                            <p style="color: #742a2a; font-size: 13px; margin: 0; line-height: 1.5;">
                                <strong>Security notice:</strong> This verification link will expire in 24 hours for security reasons.
                                If you didn't request this, please ignore this email or contact our support team.
                            </p>
                        </div>
                    </div>
                </div>

                <!-- Footer -->
                <div style="margin-top: 40px; padding-top: 25px; border-top: 1px solid #e2e8f0;">
                    <p style="color: #4a5568; font-size: 15px; margin: 0 0 10px 0;">
                        Need help? <a href="mailto:support@prismablog.com" style="color: #667eea; text-decoration: none;">Contact our support team</a>
                    </p>
                    <p style="color: #2d3748; font-size: 16px; margin: 25px 0 5px 0;">
                        Warm regards,<br>
                        <strong style="color: #667eea;">The Prisma Blog Team</strong>
                    </p>
                </div>
            </div>

            <!-- Bottom Footer -->
            <div class="footer" style="background-color: #2d3748; padding: 25px 30px; text-align: center;">
                <div style="margin-bottom: 15px;">
                    <a href="https://prismablog.com" style="margin: 0 10px; display: inline-block;">
                        <img src="https://img.icons8.com/ios-filled/24/718096/globe.png" alt="Website" style="opacity: 0.8;">
                    </a>
                    <a href="#" style="margin: 0 10px; display: inline-block;">
                        <img src="https://img.icons8.com/ios-filled/24/718096/twitter.png" alt="Twitter" style="opacity: 0.8;">
                    </a>
                    <a href="#" style="margin: 0 10px; display: inline-block;">
                        <img src="https://img.icons8.com/ios-filled/24/718096/facebook.png" alt="Facebook" style="opacity: 0.8;">
                    </a>
                </div>
                <p style="color: #a0aec0; font-size: 13px; margin: 5px 0;">
                    © 2026 Prisma Blog. All rights reserved.
                </p>
                <p style="color: #718096; font-size: 12px; margin: 5px 0;">
                    1234 Innovation Street, Tech City, TC 12345
                </p>
                <p style="color: #718096; font-size: 12px; margin: 15px 0 0 0;">
                    <a href="#" style="margin: 0 10px;">Privacy Policy</a> | 
                    <a href="#" style="margin: 0 10px;">Terms of Service</a> | 
                    <a href="#" style="margin: 0 10px;">Unsubscribe</a>
                </p>
            </div>
        </div>
    </div>

</body>
</html>
        `;
        const info = await transporter.sendMail({
          from: '"Prisma blog" <alaminahmedariyan2025@gmail.com>',
          to: user.email!,
          subject: "Verify your email ✔",
          text: "Hello world?", // Plain-text version of the message
          html: htmlContent, // HTML version of the message
        });
      } catch (err) {
        console.error("Error sending verification email:", err);
        throw err;
      }
    },
  },
  socialProviders: {
    google: {
      accessType: "offline",
      prompt: "select_account consent",
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
});
