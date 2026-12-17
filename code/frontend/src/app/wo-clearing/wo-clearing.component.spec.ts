import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { WoClearingComponent } from './wo-clearing.component';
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
import {
  WoDetailsStubComponent,
  WoGenericListStubComponent,
  WoListStubComponent
} from '../_testing/child-stubs';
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

describe('WoClearingComponent', () => {
  let component: WoClearingComponent;
  let fixture: ComponentFixture<WoClearingComponent>;
  let woServiceSpy: jasmine.SpyObj<WOService>;
  let alertServiceSpy: jasmine.SpyObj<AlertService>;
  let toolsServiceSpy: jasmine.SpyObj<ToolsService>;

  beforeEach(waitForAsync(() => {
    woServiceSpy = createWOServiceSpy();
    alertServiceSpy = createAlertServiceSpy();
    toolsServiceSpy = createToolsServiceSpy();

    const order = createMockOrder({ id: 1, workNo: 'WO-1', statusCode: 'IS', officeCode: 'WAW' });
    woServiceSpy.getOrdersByStatus.and.returnValue(of([order]));
    woServiceSpy.getProtocolCollection.and.returnValue(of([{ protocolNo: 'P-2026-01' }]));

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [
        WoClearingComponent,
        WoDetailsStubComponent,
        WoGenericListStubComponent,
        WoListStubComponent
      ],
      providers: [
        { provide: WOService, useValue: woServiceSpy },
        { provide: UserService, useValue: createUserServiceSpy() },
        { provide: DictService, useValue: createDictServiceSpy() },
        { provide: ToolsService, useValue: toolsServiceSpy },
        { provide: AlertService, useValue: alertServiceSpy },
        { provide: WorkTypeService, useValue: createWorkTypeServiceSpy() },
        { provide: AuthenticationService, useValue: createAuthServiceMock().spy }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WoClearingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load IS orders and protocols', () => {
    expect(component).toBeTruthy();
    expect(woServiceSpy.getOrdersByStatus).toHaveBeenCalledWith('IS');
    expect(woServiceSpy.getProtocolCollection).toHaveBeenCalled();
    expect(component.cols.length).toBeGreaterThan(0);
  });

  it('should filter protocols and warn if fetching without protocolNo', () => {
    component.filterProtocols({ query: 'p-2026' });
    expect(component.filteredProtocols.length).toBe(1);

    component.protocolNo = '';
    component.fetchProtocol();
    expect(alertServiceSpy.warn).toHaveBeenCalled();
  });

  it('should prepare protocol and download XLS when file is returned', () => {
    component.selectedOrders = [createMockOrder({ id: 1, workNo: 'WO-1' })];
    woServiceSpy.prepareProtocol.and.returnValue(of({ name: 'prot.xlsx', file: 'base64data' }));

    component.prepareProtocol();

    expect(woServiceSpy.prepareProtocol).toHaveBeenCalledWith([1]);
    expect(toolsServiceSpy.downloadXLSFile).toHaveBeenCalledWith('prot.xlsx', 'base64data');
    expect(alertServiceSpy.success).toHaveBeenCalled();
  });

  it('should load orders from selected protocol', () => {
    component.protocolSelected({ protocolNo: 'P-2026-01' });
    expect(component.protocolNo).toBe('P-2026-01');

    component.showOrdersFromProtocol();
    expect(woServiceSpy.getOrdersFromProtocol).toHaveBeenCalledWith('P-2026-01');
    expect(component.displayOrderFromProtocolVisibility).toBeTrue();
  });
});
