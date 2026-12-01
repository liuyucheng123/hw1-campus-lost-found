"use client";

import { useActionState } from "react";
import { loginAction, registerAction } from "@/app/actions/auth";
import { EMPTY_FORM_STATE } from "@/lib/form-state";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, EMPTY_FORM_STATE);

  return (
    <form action={formAction} className="form">
      {state.formError && <p className="alert">{state.formError}</p>}
      <div className="field">
        <label htmlFor="studentNo">学号</label>
        <input
          id="studentNo"
          name="studentNo"
          className="input"
          required
          inputMode="numeric"
          autoComplete="username"
          aria-invalid={Boolean(state.fieldErrors?.studentNo)}
        />
        {state.fieldErrors?.studentNo?.map((message) => (
          <span key={message} className="error-text">
            {message}
          </span>
        ))}
      </div>
      <div className="field">
        <label htmlFor="password">密码</label>
        <input
          id="password"
          name="password"
          type="password"
          className="input"
          required
          autoComplete="current-password"
          aria-invalid={Boolean(state.fieldErrors?.password)}
        />
        {state.fieldErrors?.password?.map((message) => (
          <span key={message} className="error-text">
            {message}
          </span>
        ))}
      </div>
      <div className="form-actions">
        <button type="submit" className="btn" disabled={pending}>
          {pending ? "登录中…" : "登录"}
        </button>
        <a href="/register">没有账号？去注册</a>
      </div>
    </form>
  );
}

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, EMPTY_FORM_STATE);

  return (
    <form action={formAction} className="form">
      {state.formError && <p className="alert">{state.formError}</p>}
      <div className="form-grid">
        <div className="field">
          <label htmlFor="studentNo">学号</label>
          <input
            id="studentNo"
            name="studentNo"
            className="input"
            required
            inputMode="numeric"
            autoComplete="username"
            placeholder="8-12 位数字"
            aria-invalid={Boolean(state.fieldErrors?.studentNo)}
          />
          {state.fieldErrors?.studentNo?.map((message) => (
            <span key={message} className="error-text">
              {message}
            </span>
          ))}
        </div>
        <div className="field">
          <label htmlFor="name">姓名</label>
          <input
            id="name"
            name="name"
            className="input"
            required
            maxLength={20}
            aria-invalid={Boolean(state.fieldErrors?.name)}
          />
          {state.fieldErrors?.name?.map((message) => (
            <span key={message} className="error-text">
              {message}
            </span>
          ))}
        </div>
        <div className="field">
          <label htmlFor="password">密码</label>
          <input
            id="password"
            name="password"
            type="password"
            className="input"
            required
            minLength={8}
            autoComplete="new-password"
            aria-invalid={Boolean(state.fieldErrors?.password)}
          />
          {state.fieldErrors?.password?.map((message) => (
            <span key={message} className="error-text">
              {message}
            </span>
          ))}
        </div>
        <div className="field">
          <label htmlFor="confirmPassword">确认密码</label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            className="input"
            required
            minLength={8}
            autoComplete="new-password"
            aria-invalid={Boolean(state.fieldErrors?.confirmPassword)}
          />
          {state.fieldErrors?.confirmPassword?.map((message) => (
            <span key={message} className="error-text">
              {message}
            </span>
          ))}
        </div>
      </div>
      <div className="form-actions">
        <button type="submit" className="btn" disabled={pending}>
          {pending ? "注册中…" : "注册并登录"}
        </button>
        <a href="/login">已有账号？去登录</a>
      </div>
    </form>
  );
}
