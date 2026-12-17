import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { MyWoComponent } from './my-wo.component';
import {
  AlertService,
  AuthenticationService,
  DictService,
  ToolsService,
  UserService,
  WOService,
  WorkTypeService
} from '../_services/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import { GroupStatusChangeStubComponent, WoDetailsStubComponent } from '../_testing/child-stubs';
import {
  createAlertServiceSpy,
  createAuthServiceMock,
  createDictServiceSpy,
  createMockOrder,
  createMockUser,
  createToolsServiceSpy,
  createUserServiceSpy,
  createWOServiceSpy,
  createWorkTypeServiceSpy
} from '../_testing/service-mocks';

describe('MyWoComponent', () => {
  let component: MyWoComponent;
  let fixture: ComponentFixture<MyWoComponent>;
  let woServiceSpy: jasmine.SpyObj<WOService>;
  let alertServiceSpy: jasmine.SpyObj<AlertService>;

  beforeEach(waitForAsync(() => {
    woServiceSpy = createWOServiceSpy();
    alertServiceSpy = createAlertServiceSpy();
    const assigned = createMockOrder({ id: 1, workNo: 'WO-100', statusCode: 'AS', typeCode: '1.1', assignee: [] });
    woServiceSpy.getAssignedOrders.and.returnValue(of([assigned]));

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [
        MyWoComponent,
        GroupStatusChangeStubComponent,
        WoDetailsStubComponent
      ],
      providers: [
        { provide: WOService, useValue: woServiceSpy },
        { provide: UserService, useValue: createUserServiceSpy() },
        { provide: WorkTypeService, useValue: createWorkTypeServiceSpy() },
        { provide: DictService, useValue: createDictServiceSpy() },
        { provide: AlertService, useValue: alertServiceSpy },
        { provide: AuthenticationService, useValue: createAuthServiceMock(createMockUser({ id: 5 })).spy },
        { provide: ToolsService, useValue: createToolsServiceSpy() }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MyWoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and fetch assigned orders for logged engineer', () => {
    expect(component).toBeTruthy();
    expect(woServiceSpy.getAssignedOrders).toHaveBeenCalledWith(5);
    expect(component.orders.length).toBe(1);
  });

  it('should finish work order and remove it from table on saveOrder()', () => {
    const order = component.orders[0];
    component.selectedOrder = order;
    component.items[0].command({});
    expect(component.displayFinishDialog).toBeTrue();
    expect(component.editedOrder.statusCode).toBe('CO');

    woServiceSpy.updateOrder.and.returnValue(of(component.editedOrder));
    component.saveOrder();

    expect(woServiceSpy.updateOrder).toHaveBeenCalled();
    expect(alertServiceSpy.success).toHaveBeenCalled();
    expect(component.orders.length).toBe(0);
  });

  it('should save comment on selected order', () => {
    component.selectedOrder = component.orders[0];
    component.newComment = 'W trakcie realizacji';
    component.saveComment();

    expect(woServiceSpy.updateOrder).toHaveBeenCalled();
    expect(alertServiceSpy.info).toHaveBeenCalled();
    expect(component.displayAddComment).toBeFalse();
  });
});
