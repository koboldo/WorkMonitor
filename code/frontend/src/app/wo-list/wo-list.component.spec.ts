import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { WoListComponent } from './wo-list.component';
import {
  DictService,
  ToolsService,
  UserService,
  WOService,
  WorkTypeService
} from '../_services/index';
import { ExportService } from '../_services/export.service';
import { SharedTestModule } from '../_testing/shared-test.module';
import { WoDetailsStubComponent } from '../_testing/child-stubs';
import {
  createDictServiceSpy,
  createExportServiceSpy,
  createMockOrder,
  createMockUser,
  createToolsServiceSpy,
  createUserServiceSpy,
  createWOServiceSpy,
  createWorkTypeServiceSpy
} from '../_testing/service-mocks';

describe('WoListComponent', () => {
  let component: WoListComponent;
  let fixture: ComponentFixture<WoListComponent>;
  let userServiceSpy: jasmine.SpyObj<UserService>;
  let exportServiceSpy: jasmine.SpyObj<ExportService>;

  beforeEach(waitForAsync(() => {
    userServiceSpy = createUserServiceSpy();
    userServiceSpy.getVentureRepresentatives.and.returnValue(of([
      createMockUser({ id: 50, firstName: 'Anna', lastName: 'Klient', company: 'Orange' })
    ]));
    exportServiceSpy = createExportServiceSpy();

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [WoListComponent, WoDetailsStubComponent],
      providers: [
        { provide: ToolsService, useValue: createToolsServiceSpy() },
        { provide: WOService, useValue: createWOServiceSpy() },
        { provide: UserService, useValue: userServiceSpy },
        { provide: WorkTypeService, useValue: createWorkTypeServiceSpy() },
        { provide: ExportService, useValue: exportServiceSpy },
        { provide: DictService, useValue: createDictServiceSpy() }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WoListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and map venture representative on listToDisplay input', () => {
    expect(component).toBeTruthy();
    const order = createMockOrder({ id: 1, workNo: 'WO-10', ventureId: 50 });
    component.exportFileName = 'lista';
    component.listToDisplay = [order];
    fixture.detectChanges();

    expect(component.list[0].ventureDisplay).toBe('Anna Klient');
    expect(component.list[0].ventureCompany).toBe('Orange');
    expect(component.summary).toBeTruthy();
  });

  it('should open details dialog and export CSV', () => {
    const order = createMockOrder({ id: 2, workNo: 'WO-20', assignee: [] });
    component.showWoDetails({}, order);
    expect(component.displayDetailsDialog).toBeTrue();

    component.customExportCsv({} as any);
    expect(exportServiceSpy.exportCsvWithPipe).toHaveBeenCalled();
  });
});
