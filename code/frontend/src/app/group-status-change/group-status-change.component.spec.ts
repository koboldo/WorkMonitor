import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { GroupStatusChangeComponent } from './group-status-change.component';
import {
  AlertService,
  DictService,
  ToolsService,
  WOService,
  WorkTypeService
} from '../_services/index';
import { CodeValue } from '../_models/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import {
  createAlertServiceSpy,
  createDictServiceSpy,
  createMockOrder,
  createMockUser,
  createToolsServiceSpy,
  createWOServiceSpy,
  createWorkTypeServiceSpy
} from '../_testing/service-mocks';

describe('GroupStatusChangeComponent', () => {
  let component: GroupStatusChangeComponent;
  let fixture: ComponentFixture<GroupStatusChangeComponent>;
  let woServiceSpy: jasmine.SpyObj<WOService>;
  let alertServiceSpy: jasmine.SpyObj<AlertService>;

  beforeEach(waitForAsync(() => {
    woServiceSpy = createWOServiceSpy();
    alertServiceSpy = createAlertServiceSpy();

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [GroupStatusChangeComponent],
      providers: [
        { provide: ToolsService, useValue: createToolsServiceSpy() },
        { provide: WOService, useValue: woServiceSpy },
        { provide: AlertService, useValue: alertServiceSpy },
        { provide: DictService, useValue: createDictServiceSpy() },
        { provide: WorkTypeService, useValue: createWorkTypeServiceSpy() }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GroupStatusChangeComponent);
    component = fixture.componentInstance;
    component.operator = createMockUser();
    component.operatorMode = true;
    fixture.detectChanges();
  });

  it('should create and exclude CL orders from listToDisplay', () => {
    expect(component).toBeTruthy();
    const o1 = createMockOrder({ id: 1, workNo: 'WO-1', statusCode: 'AS' });
    const o2 = createMockOrder({ id: 2, workNo: 'WO-2', statusCode: 'CL' });

    component.listToDisplay = [o1, o2];
    expect(component.ordersToChange.length).toBe(1);
    expect(component.ordersToChange[0].id).toBe(1);
  });

  it('should suggest matching statuses and update selected orders', () => {
    component.suggestStatus({ query: 'zak' });
    expect(component.suggestedStatuses.length).toBe(1);

    const order = createMockOrder({ id: 1, workNo: 'WO-1', typeCode: '1.1', statusCode: 'AS' });
    component.selectedOrders = [order];
    component.status = new CodeValue('CO', 'Zakończone');
    woServiceSpy.updateOrder.and.returnValue(of(order));

    spyOn(component.closeModalEvent, 'emit');
    component.changeOrdersStatus(true);

    expect(woServiceSpy.updateOrder).toHaveBeenCalled();
    expect(alertServiceSpy.success).toHaveBeenCalled();
    expect(component.closeModalEvent.emit).toHaveBeenCalledWith(false);
  });
});
