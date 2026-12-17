import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { WoStoppedListComponent } from './wo-stopped-list.component';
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
import { WoDetailsStubComponent } from '../_testing/child-stubs';
import {
  createAlertServiceSpy,
  createAuthServiceMock,
  createDictServiceSpy,
  createMockOrder,
  createMockOrderHistory,
  createMockUser,
  createToolsServiceSpy,
  createUserServiceSpy,
  createWOServiceSpy,
  createWorkTypeServiceSpy
} from '../_testing/service-mocks';

describe('WoStoppedListComponent', () => {
  let component: WoStoppedListComponent;
  let fixture: ComponentFixture<WoStoppedListComponent>;
  let woServiceSpy: jasmine.SpyObj<WOService>;
  let alertServiceSpy: jasmine.SpyObj<AlertService>;

  beforeEach(waitForAsync(() => {
    woServiceSpy = createWOServiceSpy();
    alertServiceSpy = createAlertServiceSpy();
    const order = createMockOrder({ id: 10, workNo: 'WO-10', statusCode: 'SU', assignee: [] });
    woServiceSpy.getOrdersByStatus.and.returnValue(of([order]));

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [WoStoppedListComponent, WoDetailsStubComponent],
      providers: [
        { provide: WOService, useValue: woServiceSpy },
        { provide: UserService, useValue: createUserServiceSpy() },
        { provide: DictService, useValue: createDictServiceSpy() },
        { provide: AuthenticationService, useValue: createAuthServiceMock(createMockUser({ roleCode: ['OP'] })).spy },
        { provide: ToolsService, useValue: createToolsServiceSpy() },
        { provide: AlertService, useValue: alertServiceSpy },
        { provide: WorkTypeService, useValue: createWorkTypeServiceSpy() }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WoStoppedListComponent);
    component = fixture.componentInstance;
    component.orderStatus = 'SU';
    component.allowRecover = true;
    fixture.detectChanges();
  });

  it('should create, fetch orders by status, and enable recover menu item for OP', () => {
    expect(component).toBeTruthy();
    expect(woServiceSpy.getOrdersByStatus).toHaveBeenCalledWith('SU');
    expect(component.orders.length).toBe(1);
    expect(component.items.length).toBe(2);
    expect(component.items[1].disabled).toBeFalse();
  });

  it('should add comment to selected order and save', () => {
    component.selectedOrder = component.orders[0];
    component.newComment = 'Wznawiam';
    component.saveComment();

    expect(woServiceSpy.updateOrder).toHaveBeenCalled();
    expect(alertServiceSpy.info).toHaveBeenCalled();
    expect(component.displayAddComment).toBeFalse();
  });

  it('should recover order to its previous non-SU status', () => {
    const order = component.orders[0];
    component.selectedOrder = order;
    woServiceSpy.getOrderHistoryById.and.returnValue(of([
      createMockOrderHistory({ statusCode: 'AS' })
    ]));
    woServiceSpy.updateOrder.and.returnValue(of(order));

    component.items[1].command({});

    expect(order.statusCode).toBe('AS');
    expect(woServiceSpy.updateOrder).toHaveBeenCalledWith(order);
    expect(component.orders.length).toBe(0);
  });
});
