import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { WoDetailsComponent } from './wo-details.component';
import { ToolsService, UserService, WOService, WorkTypeService } from '../_services/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import {
  createMockOrder,
  createMockOrderHistory,
  createMockRelatedItem,
  createMockUser,
  createToolsServiceSpy,
  createUserServiceSpy,
  createWOServiceSpy,
  createWorkTypeServiceSpy
} from '../_testing/service-mocks';

describe('WoDetailsComponent', () => {
  let component: WoDetailsComponent;
  let fixture: ComponentFixture<WoDetailsComponent>;
  let woServiceSpy: jasmine.SpyObj<WOService>;
  let userServiceSpy: jasmine.SpyObj<UserService>;

  beforeEach(waitForAsync(() => {
    woServiceSpy = createWOServiceSpy();
    userServiceSpy = createUserServiceSpy();
    userServiceSpy.getAll.and.returnValue(of([createMockUser({ id: 10, firstName: 'Jan', lastName: 'Kowalski' })]));
    userServiceSpy.getVentureRepresentatives.and.returnValue(of([createMockUser({ id: 20, firstName: 'Piotr', lastName: 'Klient', company: 'Telco' })]));

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [WoDetailsComponent],
      providers: [
        { provide: ToolsService, useValue: createToolsServiceSpy() },
        { provide: WOService, useValue: woServiceSpy },
        { provide: UserService, useValue: userServiceSpy },
        { provide: WorkTypeService, useValue: createWorkTypeServiceSpy() }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WoDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and initialize columns', () => {
    expect(component).toBeTruthy();
    expect(component.cols.length).toBeGreaterThan(0);
    expect(component.commentsCol.length).toBe(4);
  });

  it('should load and enrich order history when selectedOrder is set', () => {
    const historyItem = createMockOrderHistory({
      id: 1,
      itemId: 5,
      modifiedBy: 10,
      assignee: ['10'],
      ventureId: 20
    });
    const relItem = createMockRelatedItem({ id: 5, itemNo: 'ST-55' });
    woServiceSpy.getOrderHistoryById.and.returnValue(of([historyItem]));
    woServiceSpy.getRelatedItem.and.returnValue(of(relItem));

    const order = createMockOrder({ id: 99, workNo: 'WO-99', statusCode: 'OP' });
    component.selectedOrder = order;
    fixture.detectChanges();

    expect(woServiceSpy.getOrderHistoryById).toHaveBeenCalledWith(99);
    expect(order.history.length).toBe(1);
    expect(order.history[0].itemNo).toBe('ST-55');
    expect(order.history[0].ventureDisplay).toBe('Piotr Klient');
  });
});
