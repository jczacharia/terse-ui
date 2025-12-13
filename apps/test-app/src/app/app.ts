import { Component, signal } from '@angular/core';
import {
  email,
  Field,
  form,
  max,
  maxLength,
  min,
  minLength,
  required,
} from '@angular/forms/signals';
import { Btn, provideBaseCfg } from '@terse-ui/core';
import { FldCtr, Fld, FldErr, FldHint, Frm, FldLbl } from '@terse-ui/forms';
type Model = { name: string; email: string; age: number; birthday: Date };

@Component({
  selector: 'test-root',
  imports: [Field, FldCtr, Fld, FldErr, FldHint, Frm, FldLbl, Btn],
  providers: [
    provideBaseCfg(Frm, () => ({
      styles: {
        base: 'flex max-w-md flex-col gap-3 p-6',
      },
    })),
    provideBaseCfg(FldLbl, () => ({
      styles: {
        base: 'block text-sm font-medium',
      },
    })),
    provideBaseCfg(Fld, () => ({
      styles: {
        base: 'block rounded-md border border-gray-300 p-2',
      },
    })),
    provideBaseCfg(FldErr, () => ({
      styles: {
        base: 'block text-sm text-red-500',
      },
    })),
    provideBaseCfg(FldHint, () => ({
      styles: {
        base: 'block text-sm text-gray-500',
      },
    })),
    provideBaseCfg(FldCtr, () => ({
      styles: {
        base: 'flex flex-col gap-2',
      },
    })),
    provideBaseCfg(Btn, () => ({
      styles: {
        base: 'cursor-pointer rounded-md bg-blue-500 px-4 py-2 text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50',
      },
    })),
  ],
  template: `
    <form [frm]="loginForm">
      <div fldCtr>
        <label fldLbl>Name</label>
        <input [field]="loginForm.name" fld />
        <span fldHint>Enter your name</span>
        @for (error of loginForm.name().errors(); track $index) {
          <span [fldErr]="error">{{ error.message }}</span>
        }
      </div>

      <div fldCtr>
        <label fldLbl>Email</label>
        <input type="email" [field]="loginForm.email" fld />
        <span fldHint>Enter your email</span>
        @for (error of loginForm.email().errors(); track $index) {
          <span [fldErr]="error">{{ error.message }}</span>
        }
      </div>

      <div fldCtr>
        <label fldLbl>Age</label>
        <input type="number" [field]="loginForm.age" fld />
        <span fldHint>Enter your age</span>
        @for (error of loginForm.age().errors(); track $index) {
          <span [fldErr]="error">{{ error.message }}</span>
        }
      </div>

      <div fldCtr>
        <label fldLbl>Birthday</label>
        <input type="date" [field]="loginForm.birthday" fld />
        <span fldHint>Enter your birthday</span>
        @for (error of loginForm.birthday().errors(); track $index) {
          <span [fldErr]="error">{{ error.message }}</span>
        }
      </div>

      <button btn type="submit">Submit</button>
    </form>
  `,
  styles: [],
})
export class App {
  readonly model = signal<Model>({
    name: 'Jeremy',
    email: 'test@example.com',
    age: 30,
    birthday: new Date(),
  });
  readonly loginForm = form(this.model, (path) => {
    required(path.name, { message: 'Name is required' });
    minLength(path.name, 3, { message: 'Name must be at least 3 characters' });
    maxLength(path.name, 100, { message: 'Name must be less than 100 characters' });
    email(path.email, { message: 'Please enter a valid email' });
    required(path.age, { message: 'Age is required' });
    min(path.age, 18, { message: 'You must be at least 18 years old' });
    max(path.age, 100, { message: 'You must be less than 100 years old' });
    required(path.birthday, { message: 'Birthday is required' });
  });
}
