import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { ReportUnacceptedOrdersComponent } from './report-unaccepted-orders.component';
import {
  DictService,
  ToolsService,
  UserService,
  WOService,
  WorkTypeService
} from '../_services/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import {
  createDictServiceSpy,
  createMockOrder,
  createToolsServiceSpy,
  createUserServiceSpy,
  createWOServiceSpy,
  createWorkTypeServiceSpy
} from '../_testing/service-mocks';

describe('ReportUnacceptedOrdersComponent', () => {
  let component: ReportUnacceptedOrdersComponent;
  let fixture: ComponentFixture<ReportUnacceptedOrdersComponent>;
  let woServiceSpy: jasmine.SpyObj<WOService>;

  beforeEach(waitForAsync(() => {
    woServiceSpy = createWOServiceSpy();
    woServiceSpy.getOrdersByStatus.and.returnValue(of([
      createMockOrder({ id: 1, workNo: 'WO-1', assignee: [] }),
      createMockOrder({ id: 2, workNo: 'WO-2', assignee: [] })
    ]));

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [ReportUnacceptedOrdersComponent],
      providers: [
        { provide: WOService, useValue: woServiceSpy },
        { provide: UserService, useValue: createUserServiceSpy() },
        { provide: DictService, useValue: createDictServiceSpy() },
        { provide: WorkTypeService, useValue: createWorkTypeServiceSpy() },
        { provide: ToolsService, useValue: createToolsServiceSpy() }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReportUnacceptedOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and fetch unaccepted (IS) orders', () => {
    expect(component).toBeTruthy();
    expect(woServiceSpy.getOrdersByStatus).toHaveBeenCalledWith('IS');
    expect(component.orders.length).toBe(2);
  });

  it('should remove selected order via context menu action', () => {
    component.selectedOrder = component.orders[0];
    component.onRowSelect({});
    component.items[0].command({});

    expect(component.orders.length).toBe(1);
    expect(component.orders[0].id).toBe(2);
  });
});
