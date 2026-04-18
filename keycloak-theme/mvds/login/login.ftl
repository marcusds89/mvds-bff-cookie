<#import "template.ftl" as layout>
<@layout.registrationLayout displayMessage=!messagesPerField.existsError('username','password') displayInfo=false; section>
  <#if section = "header">
    <!-- Logo -->
    <div class="mvds-logo-container">
      <svg class="mvds-logo" viewBox="0 0 32 32" height="48" width="48" role="img" aria-hidden="true">
        <path d="M4 28V4l12 8L28 4v24l-12-8L4 28z" fill="currentColor" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/>
        <circle cx="16" cy="16" r="5" fill="var(--color-accent-primary-soft, #60A5FA)"/>
      </svg>
      <span class="mvds-wordmark">MVDS Cookie</span>
    </div>
    <h1 class="mvds-login-title">${msg("loginTitle")}</h1>
  <#elseif section = "form">
    <#if message?has_content && (message.type = "error" || message.type = "warning")>
      <div role="alert" aria-live="assertive" class="mvds-alert mvds-alert-error">
        <span class="mvds-alert-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
        </span>
        <span class="mvds-alert-text">${kcSanitize(message.summary)?no_esc}</span>
      </div>
    </#if>

    <form id="kc-form-login" onsubmit="login.disabled = true; return true;" action="${url.loginAction}" method="post">
      <div class="mvds-field">
        <label for="username" class="mvds-label">
          ${msg("usernameOrEmail")}
          <span aria-label="obrigat&oacute;rio" class="mvds-required">*</span>
        </label>
        <input id="username" name="username" type="text"
               class="mvds-input"
               autocomplete="username"
               autofocus
               required
               value="${(login.username!'')}"
               aria-invalid="<#if messagesPerField.existsError('username')>true<#else>false</#if>"
        />
      </div>

      <div class="mvds-field">
        <label for="password" class="mvds-label">
          ${msg("password")}
          <span aria-label="obrigat&oacute;rio" class="mvds-required">*</span>
        </label>
        <div class="mvds-input-wrapper">
          <input id="password" name="password" type="password"
                 class="mvds-input mvds-input-password"
                 autocomplete="current-password"
                 required
          />
          <button type="button"
                  id="password-toggle"
                  class="mvds-password-toggle hidden"
                  aria-label="Mostrar senha"
                  aria-pressed="false"
                  aria-controls="password">
            <svg class="mvds-eye-icon mvds-eye-open" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
            <svg class="mvds-eye-icon mvds-eye-closed" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:none">
              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
              <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
              <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/>
              <line x1="1" y1="1" x2="23" y2="23"/>
            </svg>
          </button>
        </div>
      </div>

      <#if realm.resetPasswordAllowed>
        <div class="mvds-forgot-link-container">
          <a href="${url.loginResetCredentialsUrl}" class="mvds-link">${msg("doForgotPassword")}</a>
        </div>
      </#if>

      <div class="mvds-submit-container">
        <button type="submit" class="mvds-btn mvds-btn-primary mvds-btn-lg mvds-btn-full" name="login" id="kc-login">
          ${msg("doLogIn")}
        </button>
      </div>
    </form>
  </#if>
</@layout.registrationLayout>
