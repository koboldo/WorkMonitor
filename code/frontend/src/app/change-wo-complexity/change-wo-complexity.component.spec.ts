import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { ChangeWoComplexityComponent } from './change-wo-complexity.component';
import {
  AlertService,
  AuthenticationService,
  DictService,
  ToolsService,
  UserService,
  WOService,
  WorkTypeService
} from '../_services/index';
import { WorkType } from '../_models/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import { StatusDetailsStubComponent, WoDetailsStubComponent } from '../_testing/child-stubs';
import {
  createAlertServiceSpy,
  createAuthServiceMock,
  createDictServiceSpy,
  createMockOrder,
  createToolsServiceSpy,
  createUserServiceSpy,
  createWOServiceSpy,
  createWorkTypeServiceSpy
} from '../_testing/service-mocks';

describe('ChangeWoComplexityComponent', () => {
  let component: ChangeWoComplexityComponent;
  let fixture: ComponentFixture<ChangeWoComplexityComponent>;
  let woServiceSpy: jasmine.SpyObj<WOService>;
  let workTypeServiceSpy: jasmine.SpyObj<WorkTypeService>;
  let toolsServiceSpy: jasmine.SpyObj<ToolsService>;
  let alertServiceSpy: jasmine.SpyObj<AlertService>;

  beforeEach(waitForAsync(() => {
    woServiceSpy = createWOServiceSpy();
    workTypeServiceSpy = createWorkTypeServiceSpy();
    toolsServiceSpy = createToolsServiceSpy();
    alertServiceSpy = createAlertServiceSpy();

    woServiceSpy.getOrdersByDates.and.returnValue(of([
      createMockOrder({ id: 1, workNo: 'WO-1', statusCode: 'AS', typeCode: '1.1', officeCode: 'CEN', complexityCode: 'STD' }),
      createMockOrder({ id: 2, workNo: 'WO-2', statusCode: 'CA' })
    ]));

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [
        ChangeWoComplexityComponent,
        StatusDetailsStubComponent,
        WoDetailsStubComponent
      ],
      providers: [
        { provide: WOService, useValue: woServiceSpy },
        { provide: UserService, useValue: createUserServiceSpy() },
        { provide: WorkTypeService, useValue: workTypeServiceSpy },
        { provide: DictService, useValue: createDictServiceSpy() },
        { provide: ToolsService, useValue: toolsServiceSpy },
        { provide: AlertService, useValue: alertServiceSpy },
        { provide: AuthenticationService, useValue: createAuthServiceMock().spy }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChangeWoComplexityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and filter out CA and SU orders', () => {
    expect(component).toBeTruthy();
    expect(component.orders.length).toBe(1);
    expect(component.orders[0].id).toBe(1);
  });

  it('should open complexity dialog and save updated complexity', () => {
    component.selectedOrder = component.orders[0];
    workTypeServiceSpy.getWorkType.and.returnValue(Object.assign(new WorkType(), { complexity: 8 }));

    component.items[0].command({});
    expect(component.displayChangeComplexityDialog).toBeTrue();
    expect(component.editedOrder.complexityCode).toBe('HRD');
    expect(component.editedOrder.complexity).toBe(8);

    toolsServiceSpy.findSelectedOrderIndex.and.returnValue(0);
    woServiceSpy.updateOrder.and.returnValue(of(component.editedOrder));
    component.doChangeComplexity();

    expect(woServiceSpy.updateOrder).toHaveBeenCalled();
    expect(alertServiceSpy.success).toHaveBeenCalled();
    expect(component.displayChangeComplexityDialog).toBeFalse();
  });
});
