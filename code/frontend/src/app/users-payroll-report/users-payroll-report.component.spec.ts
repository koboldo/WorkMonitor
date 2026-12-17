import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { UsersPayrollReportComponent } from './users-payroll-report.component';
import {
  AlertService,
  AuthenticationService,
  DictService,
  PayrollService,
  ToolsService,
  UserService
} from '../_services/index';
import { ExportService } from '../_services/export.service';
import { CompletedOrderService } from '../_services/completedOrders.service';
import { UserPayroll } from '../_models/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import {
  createAlertServiceSpy,
  createAuthServiceMock,
  createCompletedOrderServiceSpy,
  createDictServiceSpy,
  createExportServiceSpy,
  createMockUser,
  createPayrollServiceSpy,
  createToolsServiceSpy,
  createUserServiceSpy
} from '../_testing/service-mocks';

describe('UsersPayrollReportComponent', () => {
  let component: UsersPayrollReportComponent;
  let fixture: ComponentFixture<UsersPayrollReportComponent>;
  let payrollServiceSpy: jasmine.SpyObj<PayrollService>;

  beforeEach(waitForAsync(() => {
    payrollServiceSpy = createPayrollServiceSpy();

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [UsersPayrollReportComponent],
      providers: [
        { provide: UserService, useValue: createUserServiceSpy() },
        { provide: PayrollService, useValue: payrollServiceSpy },
        { provide: AlertService, useValue: createAlertServiceSpy() },
        { provide: DictService, useValue: createDictServiceSpy() },
        { provide: ToolsService, useValue: createToolsServiceSpy() },
        { provide: AuthenticationService, useValue: createAuthServiceMock(createMockUser({ roleCode: ['PR'] })).spy },
        { provide: CompletedOrderService, useValue: createCompletedOrderServiceSpy() },
        { provide: ExportService, useValue: createExportServiceSpy() }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UsersPayrollReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load historical payrolls for PR operator', () => {
    expect(component).toBeTruthy();
    expect(payrollServiceSpy.getHistorical).toHaveBeenCalled();
    expect(component.cols.length).toBe(4);
  });

  it('should generate chart datasets from historical payrolls', () => {
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const p = Object.assign(new UserPayroll(), {
      periodDate: `${ym}-01`,
      formattedPeriodDate: `${ym}-01`,
      formattedPoolRate: '12.50',
      budget: '10000',
      totalDue: 5000
    });

    component.generateDataForCharts([p]);

    expect(component.budgetData.labels).toContain(`${ym}-01`);
    expect(component.poolRateData.datasets[0].data).toContain('12.50');
    expect(component.payrollReportData.length).toBe(1);
    expect(component.payrollReportData[0].payrollCost).toBe(5000);
  });
});
