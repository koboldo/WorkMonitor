import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { MyPayrollComponent } from './my-payroll.component';
import { AuthenticationService, PayrollService } from '../_services/index';
import { CompletedOrderService } from '../_services/completedOrders.service';
import { UserPayroll } from '../_models/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import { WoListStubComponent } from '../_testing/child-stubs';
import {
  createAuthServiceMock,
  createCompletedOrderServiceSpy,
  createMockUser,
  createPayrollServiceSpy
} from '../_testing/service-mocks';

describe('MyPayrollComponent', () => {
  let component: MyPayrollComponent;
  let fixture: ComponentFixture<MyPayrollComponent>;
  let payrollServiceSpy: jasmine.SpyObj<PayrollService>;

  beforeEach(waitForAsync(() => {
    payrollServiceSpy = createPayrollServiceSpy();
    const user = createMockUser({ id: 5 });
    const curr = Object.assign(new UserPayroll(), { periodDate: '2026-12-01', user, totalDue: 4200 });
    const hist = Object.assign(new UserPayroll(), { periodDate: '2026-11-01', user, totalDue: 4000 });
    payrollServiceSpy.getCurrentPersonal.and.returnValue(of([curr]));
    payrollServiceSpy.getHistoricalPersonal.and.returnValue(of([hist]));

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [MyPayrollComponent, WoListStubComponent],
      providers: [
        { provide: PayrollService, useValue: payrollServiceSpy },
        { provide: AuthenticationService, useValue: createAuthServiceMock(user).spy },
        { provide: CompletedOrderService, useValue: createCompletedOrderServiceSpy() }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MyPayrollComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load personal current and historical payrolls', () => {
    expect(component).toBeTruthy();
    expect(payrollServiceSpy.getCurrentPersonal).toHaveBeenCalled();
    expect(payrollServiceSpy.getHistoricalPersonal).toHaveBeenCalled();
    expect(component.historicalPayrolls.length).toBe(1);
    expect(component.rowGroupMetadata['2026-11-01']).toEqual({ index: 0, size: 1 });
  });
});
