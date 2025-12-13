import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ThemeAir } from './theme-air';

describe('ThemeAir', () => {
  let component: ThemeAir;
  let fixture: ComponentFixture<ThemeAir>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ThemeAir]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ThemeAir);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
